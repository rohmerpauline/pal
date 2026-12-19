export const GENRES = [
  { slug: 'fiction', name: 'Fiction' },
  { slug: 'classics', name: 'Classiques' },
  { slug: 'fantasy', name: 'Fantasy' },
  { slug: 'science_fiction', name: 'Science-fiction' },
  { slug: 'mystery', name: 'Policier' },
  { slug: 'romance', name: 'Romance' },
  { slug: 'historical_fiction', name: 'Roman historique' },
  { slug: 'thriller', name: 'Thriller' },
  { slug: 'horror', name: 'Horreur' },
  { slug: 'poetry', name: 'Poésie' },
  { slug: 'history', name: 'Histoire' },
  { slug: 'biography', name: 'Biographie' },
  { slug: 'philosophy', name: 'Philosophie' },
  { slug: 'psychology', name: 'Psychologie' },
  { slug: 'science', name: 'Sciences' },
  { slug: 'art', name: 'Art' },
  { slug: 'travel', name: 'Voyage' },
  { slug: 'cooking', name: 'Cuisine' },
  { slug: 'children', name: 'Jeunesse' },
  { slug: 'young_adult', name: 'Young adult' },
] as const;

// code : pour la recherche Open Library / short : ce qu'on stocke
export const LANGUAGES = [
  { code: 'fre', short: 'fr' },
  { code: 'eng', short: 'en' },
] as const;
