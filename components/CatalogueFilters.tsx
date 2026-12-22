import { Suspense } from 'react';
import { connection } from 'next/server';
import { getGenres } from '@/src/lib/genres';
import { getPublicationYearBounds } from '@/src/lib/books';
import PublicationYearFilter from './PublicationYearFilter';
import SubjectFilter from './SubjectFilter';

async function SubjectFilterSection() {
  await connection();
  const genres = await getGenres();

  return <SubjectFilter genres={genres} />;
}

async function PublicationYearFilterSection() {
  await connection();
  const { minYear, maxYear } = await getPublicationYearBounds();

  return <PublicationYearFilter minYear={minYear} maxYear={maxYear} />;
}

const CatalogueFilters = () => (
  <section aria-labelledby="catalogue-filters-title" className="mb-8">
    <h2 id="catalogue-filters-title" className="font-display text-2xl font-bold">
      Filtres
    </h2>
    <div className="mt-5 space-y-6">
      <Suspense fallback={<p>Chargement des filtres...</p>}>
        <SubjectFilterSection />
        <PublicationYearFilterSection />
      </Suspense>
    </div>
  </section>
);

export default CatalogueFilters;
