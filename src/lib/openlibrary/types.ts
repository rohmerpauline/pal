export type OpenLibrarySearchResponse = {
  numFound: number;
  start: number;
  docs: OpenLibrarySearchResult[];
};

export type OpenLibrarySearchResult = {
  key: string; // "/works/OL45804W"
  title: string;
  author_name?: string[];
  author_key?: string[];
  first_publish_year?: number;
  cover_i?: number;
};

// La fiche d'une œuvre : /works/OL45804W.json
export type OpenLibraryWork = {
  description?: string | { type: string; value: string };
};
