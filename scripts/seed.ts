import { randomUUID } from 'node:crypto';
import { db } from '../src/prisma/db';
import { GENRES, LANGUAGES } from '../src/lib/openlibrary/genres';
import {
  extractDescription,
  isCompleteResult,
  mapOpenLibrarySearchResult,
  type BookSeedData,
} from '../src/lib/openlibrary/map';
import type { OpenLibrarySearchResponse, OpenLibraryWork } from '../src/lib/openlibrary/types';

const BOOKS_PER_SEARCH = 100;
const DELAY_MS = 1000;
const USER_AGENT = 'PAL-portfolio-project (github.com/rohmerpauline/pal)';
const FIELDS = 'key,title,author_name,author_key,first_publish_year,cover_i';

type CollectedBook = {
  data: BookSeedData;
  languages: Set<string>;
  genreSlugs: Set<string>;
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJson<T>(url: URL): Promise<T> {
  const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!response.ok) throw new Error(`${response.status} sur ${url.href}`);
  return (await response.json()) as T;
}

// --- Étape 1 : récupérer les livres (genres × langues) -------------------

async function collectBooks(): Promise<Map<string, CollectedBook>> {
  const books = new Map<string, CollectedBook>();

  for (const genre of GENRES) {
    for (const language of LANGUAGES) {
      const url = new URL('https://openlibrary.org/search.json');
      url.searchParams.set('q', `subject:${genre.slug} language:${language.code}`);
      url.searchParams.set('fields', FIELDS);
      url.searchParams.set('limit', String(BOOKS_PER_SEARCH));

      const { docs } = await fetchJson<OpenLibrarySearchResponse>(url);

      for (const result of docs.filter(isCompleteResult)) {
        const data = mapOpenLibrarySearchResult(result);
        const existing = books.get(data.olKey);
        if (existing) {
          existing.languages.add(language.short);
          existing.genreSlugs.add(genre.slug);
        } else {
          books.set(data.olKey, {
            data,
            languages: new Set([language.short]),
            genreSlugs: new Set([genre.slug]),
          });
        }
      }

      console.log(`✔ ${genre.name} (${language.short}) : ${books.size} livres collectés`);
      await sleep(DELAY_MS);
    }
  }
  return books;
}

// --- Étape 2 : écrire en base, livre par livre ---------------------------

async function fetchDescription(olKey: string): Promise<string | null> {
  try {
    const work = await fetchJson<OpenLibraryWork>(new URL(`https://openlibrary.org${olKey}.json`));
    return extractDescription(work);
  } catch (error) {
    console.warn(`⚠ Description de ${olKey} ignorée : ${(error as Error).message}`);
    return null;
  } finally {
    await sleep(DELAY_MS);
  }
}

const authorIds = new Map<string, string>();

async function getOrCreateAuthor(olKey: string, name: string): Promise<string> {
  const cached = authorIds.get(olKey);
  if (cached) return cached;

  const existing = await db.orm.public.Author.where({ olKey }).first();
  const id = existing?.id ?? randomUUID();
  if (!existing) await db.orm.public.Author.create({ id, olKey, name });
  authorIds.set(olKey, id);
  return id;
}

async function createGenres(): Promise<Map<string, string>> {
  const genreIds = new Map<string, string>();
  for (const genre of GENRES) {
    const existing = await db.orm.public.Genre.where({ slug: genre.slug }).first();
    const id = existing?.id ?? randomUUID();
    if (!existing) await db.orm.public.Genre.create({ id, slug: genre.slug, name: genre.name });
    genreIds.set(genre.slug, id);
  }
  return genreIds;
}

async function writeBooks(books: Map<string, CollectedBook>) {
  const genreIds = await createGenres();
  const total = books.size;
  let processed = 0;
  let created = 0;

  for (const { data, languages, genreSlugs } of books.values()) {
    processed++;

    // Déjà en base (lancement précédent) : on saute, sans redemander la description
    const existing = await db.orm.public.Book.where({ olKey: data.olKey }).first();
    if (existing) continue;

    const description = await fetchDescription(data.olKey);

    const bookId = randomUUID();
    await db.orm.public.Book.create({
      id: bookId,
      olKey: data.olKey,
      title: data.title,
      firstPublishYear: data.firstPublishYear,
      coverId: data.coverId,
      description,
      languages: [...languages],
    });

    for (const author of data.authors) {
      const authorId = await getOrCreateAuthor(author.olKey, author.name);
      await db.orm.public.BookAuthor.create({ bookId, authorId });
    }

    for (const slug of genreSlugs) {
      const genreId = genreIds.get(slug);
      if (genreId) await db.orm.public.BookGenre.create({ bookId, genreId });
    }

    created++;
    if (created % 25 === 0) console.log(`  ${processed}/${total} traités, ${created} créés`);
  }

  console.log(`\nTerminé : ${created} livres créés (${total - created} déjà présents).`);
}

// --- Programme principal ------------------------------------------------

async function main() {
  const books = await collectBooks();
  await writeBooks(books);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.close());
