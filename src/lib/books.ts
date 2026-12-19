import { db } from '@/src/prisma/db';

export async function getBooks() {
  return db.orm.public.Book.select('id', 'title', 'firstPublishYear', 'coverId')
    .include('authors', (authors) =>
      authors.select('authorId').include('author', (author) => author.select('name')),
    )
    .include('genres', (genres) =>
      genres.select('genreId').include('genre', (genre) => genre.select('name')),
    )
    .orderBy([(book) => book.title.asc(), (book) => book.id.asc()])
    .limit(50)
    .all();
}

export type BookListItem = Awaited<ReturnType<typeof getBooks>>[number];
