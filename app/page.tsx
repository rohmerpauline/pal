import { Suspense } from 'react';
import { connection } from 'next/server';
import BookListWithLoadMore from '@/components/BookListWithLoadMore';
import CatalogueFilters from '@/components/CatalogueFilters';
import { getBooks } from '@/src/lib/books';

async function CatalogueBooks() {
  await connection();
  const page = await getBooks({});

  return <BookListWithLoadMore initialPage={page} />;
}

export default function Home() {
  return (
    <main className="mx-5 my-8 gap-8 md:grid md:grid-cols-[300px_auto]">
      <CatalogueFilters />
      <div>
        <h1 className="font-display text-4xl font-bold">Catalogue</h1>
        <Suspense fallback={<p className="mt-5">Chargement du catalogue...</p>}>
          <CatalogueBooks />
        </Suspense>
      </div>
    </main>
  );
}
