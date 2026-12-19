import type { OpenLibrarySearchResult, OpenLibraryWork } from './types';

export type BookSeedData = {
  olKey: string;
  title: string;
  firstPublishYear: number | null;
  coverId: number;
  authors: { olKey: string; name: string }[];
};

type CompleteResult = OpenLibrarySearchResult & {
  cover_i: number;
  author_name: string[];
};

export const isCompleteResult = (result: OpenLibrarySearchResult): result is CompleteResult =>
  (result.key?.trim().length ?? 0) > 0 &&
  (result.title?.trim().length ?? 0) > 0 &&
  Boolean(result.author_name?.some((author) => author.trim().length > 0)) &&
  Number.isInteger(result.cover_i);

export const mapOpenLibrarySearchResult = (result: CompleteResult): BookSeedData => {
  const authors: BookSeedData['authors'] = [];
  const seenKeys = new Set<string>();

  result.author_name.forEach((rawName, index) => {
    const name = rawName.trim();
    const olKey = result.author_key?.[index] ?? `name:${name}`;
    if (name && !seenKeys.has(olKey)) {
      seenKeys.add(olKey);
      authors.push({ olKey, name });
    }
  });

  return {
    olKey: result.key,
    title: result.title.trim(),
    firstPublishYear: result.first_publish_year ?? null,
    coverId: result.cover_i,
    authors,
  };
};

export const extractDescription = (work: OpenLibraryWork): string | null => {
  const raw = typeof work.description === 'string' ? work.description : work.description?.value;
  const text = raw?.trim();
  return text ? text : null;
};
