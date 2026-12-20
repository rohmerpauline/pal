import LanguageFilter from './LanguageFilter';
import PublicationYearFilter from './PublicationYearFilter';
import SubjectFilter from './SubjectFilter';

const CatalogueFilters = () => (
  <section aria-labelledby="catalogue-filters-title" className="mb-8">
    <h2 id="catalogue-filters-title" className="font-display text-2xl font-bold">
      Filtres
    </h2>
    <div className="mt-5 space-y-6">
      <SubjectFilter />
      <LanguageFilter />
      <PublicationYearFilter />
    </div>
  </section>
);

export default CatalogueFilters;
