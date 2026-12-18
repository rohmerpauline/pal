import { LuSearch } from 'react-icons/lu';

const CatalogueSearch = () => (
  <form action="/" method="get" role="search" className="min-w-0 flex-1">
    <label htmlFor="catalogue-search" className="sr-only">
      Rechercher dans le catalogue
    </label>
    <div className="border-border focus-within:border-border-strong flex h-12 items-center gap-3 rounded-lg border px-4 transition-colors">
      <LuSearch aria-hidden="true" className="text-muted h-4 w-4 shrink-0" />
      <input
        id="catalogue-search"
        name="q"
        type="search"
        placeholder="Titre, auteur.ice..."
        className="text-foreground placeholder:text-muted min-w-0 flex-1 bg-transparent text-base font-medium outline-none"
      />
    </div>
  </form>
);

export default CatalogueSearch;
