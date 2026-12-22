import { db } from '@/src/prisma/db';

export async function getGenres() {
  return db.orm.public.Genre.select('id', 'slug', 'name')
    .include('books', (books) => books.count())
    .orderBy((genre) => genre.name.asc())
    .all();
}

export type GenreWithCount = Awaited<ReturnType<typeof getGenres>>[number];
