import { Suspense } from 'react';
import { connection } from 'next/server';
import BookListWithLoadMore from '@/components/BookListWithLoadMore';
import { getBooks } from '@/src/lib/books';

async function CatalogueBooks() {
  await connection();
  const page = await getBooks({});

  return <BookListWithLoadMore initialPage={page} />;
}

export default function Home() {
  return (
    <main className="mx-5 my-8">
      <h1 className="font-display text-4xl font-bold">Catalogue</h1>
      <Suspense fallback={<p className="mt-5">Chargement du catalogue...</p>}>
        <CatalogueBooks />
      </Suspense>
    </main>
  );
}
