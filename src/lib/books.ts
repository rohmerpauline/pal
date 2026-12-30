import { db } from '@/src/prisma/db';

export class InvalidBooksParametersError extends Error {}

type BookCursor = { title: string; id: string };

export function decodeBookCursor(cursor: string): BookCursor {
  if (!cursor || cursor.length > 8192 || !/^[A-Za-z0-9_-]+$/.test(cursor)) {
    throw new InvalidBooksParametersError('Invalid cursor.');
  }

  let value: unknown;
  try {
    const bytes = Buffer.from(cursor, 'base64url');
    if (bytes.toString('base64url') !== cursor) {
      throw new InvalidBooksParametersError('Invalid cursor.');
    }
    value = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    throw new InvalidBooksParametersError('Invalid cursor.');
  }

  if (
    typeof value !== 'object' ||
    value === null ||
    !('title' in value) ||
    typeof value.title !== 'string' ||
    !('id' in value) ||
    typeof value.id !== 'string' ||
    !value.id
  ) {
    throw new InvalidBooksParametersError('Invalid cursor.');
  }
  return { title: value.title, id: value.id };
}

async function queryBooks(cursor: BookCursor | undefined, limit: number) {
  const query = db.orm.public.Book.select('id', 'title', 'firstPublishYear', 'coverId')
    .include('authors', (authors) =>
      authors.select('authorId').include('author', (author) => author.select('name')),
    )
    .include('genres', (genres) =>
      genres.select('genreId').include('genre', (genre) => genre.select('name')),
    )
    .orderBy([(book) => book.title.asc(), (book) => book.id.asc()]);

  return (cursor ? query.cursor(cursor) : query).limit(limit).all();
}

export type BookSummary = Awaited<ReturnType<typeof queryBooks>>[number];
export type BookListItem = BookSummary;

export type BookPage = {
  books: BookSummary[];
  nextCursor: string | null;
};

export async function getBooks({
  cursor,
  limit = 7,
}: {
  cursor?: string;
  limit?: number;
} = {}): Promise<BookPage> {
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
    throw new InvalidBooksParametersError('Limit must be between 1 and 50.');
  }

  const rows = await queryBooks(
    cursor === undefined ? undefined : decodeBookCursor(cursor),
    limit + 1,
  );
  const books = rows.slice(0, limit);
  const last = books[books.length - 1];
  const nextCursor =
    rows.length > limit && last
      ? Buffer.from(JSON.stringify({ title: last.title, id: last.id })).toString('base64url')
      : null;

  return { books, nextCursor };
}

export async function getPublicationYearBounds() {
  return db.orm.public.Book.where((book) => book.firstPublishYear.neq(0)).aggregate(
    (aggregate) => ({
      minYear: aggregate.min('firstPublishYear'),
      maxYear: aggregate.max('firstPublishYear'),
    }),
  );
}
