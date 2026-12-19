import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { BookListItem } from '@/src/lib/books';
import BookList from './BookList';

afterEach(cleanup);

describe('BookList', () => {
  it('displays the details of each book, including all authors and genres', () => {
    const books: BookListItem[] = [
      {
        id: '1',
        title: 'Premier livre',
        firstPublishYear: 2023,
        coverId: null,
        authors: [
          { authorId: 'a', author: { name: 'Camille' } },
          { authorId: 'b', author: { name: 'Lou' } },
        ],
        genres: [
          { genreId: 'a', genre: { name: 'Roman' } },
          { genreId: 'b', genre: { name: 'Aventure' } },
        ],
      },
      {
        id: '2',
        title: 'Deuxième livre',
        firstPublishYear: null,
        coverId: null,
        authors: [],
        genres: [],
      },
    ];

    render(<BookList books={books} />);

    const rows = screen.getAllByRole('listitem');
    expect(rows).toHaveLength(2);
    expect(within(rows[0]).getByText('Camille, Lou · 2023')).toBeInTheDocument();
    expect(within(rows[0]).getByText('Roman, Aventure')).toBeInTheDocument();
    expect(within(rows[1]).getByText('Auteur inconnu · -')).toBeInTheDocument();
    expect(within(rows[1]).queryByText('Genre inconnu')).not.toBeInTheDocument();
    expect(rows[1].querySelectorAll('p')).toHaveLength(2);
  });

  it('handles missing author and genre relations without hiding existing names', () => {
    render(
      <BookList
        books={[
          {
            id: '1',
            title: 'Un livre',
            firstPublishYear: 2020,
            coverId: null,
            authors: [
              { authorId: 'a', author: { name: 'Camille' } },
              { authorId: 'b', author: null },
            ],
            genres: [
              { genreId: 'a', genre: { name: 'Roman' } },
              { genreId: 'b', genre: null },
            ],
          },
        ]}
      />,
    );

    expect(screen.getByText('Camille · 2020')).toBeInTheDocument();
    expect(screen.getByText('Roman')).toBeInTheDocument();
    expect(screen.queryByText('Genre inconnu')).not.toBeInTheDocument();
  });

  it('displays an empty state when there are no books', () => {
    render(<BookList books={[]} />);

    expect(screen.getByText('Aucun livre dans le catalogue pour le moment.')).toBeInTheDocument();
  });
});
