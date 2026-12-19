import { Suspense } from 'react';
import { connection } from 'next/server';
import BookList from '@/components/BookList';
import { getBooks } from '@/src/lib/books';

async function CatalogueBooks() {
  await connection();
  const books = await getBooks();

  return <BookList books={books} />;
}

export default function Home() {
  return (
    <main className="mx-5 my-8">
      <h1 className="font-display text-4xl font-bold">Catalogue</h1>
      <Suspense fallback={<p>Chargement des livres...</p>}>
        <CatalogueBooks />
      </Suspense>
    </main>
  );
}
