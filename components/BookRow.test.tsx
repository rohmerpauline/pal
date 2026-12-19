import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import BookRow from './BookRow';

afterEach(cleanup);

describe('BookRow', () => {
  it('displays the book details and the add button', () => {
    render(
      <BookRow
        title="Une histoire"
        author="Camille Martin"
        firstPublishYear={2023}
        genre="Roman"
      />,
    );

    expect(screen.getByRole('heading', { name: 'Une histoire' })).toBeInTheDocument();
    expect(screen.getByText('Camille Martin · 2023')).toBeInTheDocument();
    expect(screen.getByText('Roman')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ajouter à ma pile' })).toHaveAttribute(
      'type',
      'button',
    );
    expect(screen.getAllByText('Une histoire')).toHaveLength(2);
    expect(screen.getAllByText('Une histoire')[0].parentElement).toHaveClass('w-15', 'h-22');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('displays the Open Library cover when a cover ID is provided', () => {
    render(
      <BookRow
        title="Une histoire"
        author="Camille Martin"
        firstPublishYear={2023}
        genre="Roman"
        coverId={14314858}
      />,
    );

    const cover = screen.getByRole('img', { name: 'Couverture de Une histoire' });
    expect(cover).toHaveAttribute(
      'src',
      expect.stringContaining(
        encodeURIComponent('https://covers.openlibrary.org/b/id/14314858-M.jpg'),
      ),
    );
    expect(cover).toHaveClass('object-contain', 'w-15', 'h-22');
    expect(screen.getAllByText('Une histoire')).toHaveLength(1);
  });

  it('displays a dash when the publication year is 0', () => {
    render(
      <BookRow title="Une histoire" author="Camille Martin" firstPublishYear={0} genre="Roman" />,
    );

    expect(screen.getByText('Camille Martin · -')).toBeInTheDocument();
  });
});
