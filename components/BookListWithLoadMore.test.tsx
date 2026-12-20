import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BookPage } from '@/src/lib/books';
import BookListWithLoadMore from './BookListWithLoadMore';
import QueryProvider from './QueryProvider';

vi.mock('axios');

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

const page = (id: string, nextCursor: string | null): BookPage => ({
  books: [
    { id, title: `Livre ${id}`, firstPublishYear: 2020, coverId: null, authors: [], genres: [] },
  ],
  nextCursor,
});

describe('BookListWithLoadMore', () => {
  it('uses the server page, loads additional books and preserves focus until the last page', async () => {
    let resolveResponse: ((response: { data: BookPage }) => void) | undefined;
    vi.mocked(axios.get).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveResponse = resolve;
        }),
    );
    const user = userEvent.setup();
    render(
      <QueryProvider>
        <BookListWithLoadMore initialPage={page('1', 'cursor-1')} />
      </QueryProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Livre 1' })).toBeInTheDocument();
    expect(axios.get).not.toHaveBeenCalled();
    const button = screen.getByRole('button', { name: 'Charger plus' });
    button.focus();
    await user.click(button);
    expect(screen.getByRole('button', { name: 'Chargement...' })).toBeDisabled();
    expect(axios.get).toHaveBeenCalledWith('/api/books', { params: { cursor: 'cursor-1' } });
    resolveResponse!({ data: page('2', 'cursor-2') });
    expect(await screen.findByRole('heading', { name: 'Livre 2' })).toBeInTheDocument();
    expect(screen.getByRole('status', { hidden: true })).toHaveTextContent(
      "D'autres livres ont été chargés.",
    );
    await waitFor(() => expect(button).toHaveFocus());

    vi.mocked(axios.get).mockResolvedValueOnce({ data: page('3', null) });
    await user.click(button);
    expect(await screen.findByRole('heading', { name: 'Livre 3' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Charger plus' })).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('status', { hidden: true })).toHaveFocus());
  });

  it('shows an error and allows retrying when loading fails', async () => {
    vi.mocked(axios.get)
      .mockRejectedValueOnce(new Error('Erreur HTTP'))
      .mockResolvedValueOnce({ data: page('2', null) });
    const user = userEvent.setup();
    render(
      <QueryProvider>
        <BookListWithLoadMore initialPage={page('1', 'cursor-1')} />
      </QueryProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Charger plus' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Impossible de charger');
    await user.click(screen.getByRole('button', { name: 'Charger plus' }));
    expect(await screen.findByRole('heading', { name: 'Livre 2' })).toBeInTheDocument();
  });

  it('announces when the next page contains no books', async () => {
    vi.mocked(axios.get).mockResolvedValueOnce({ data: { books: [], nextCursor: null } });
    const user = userEvent.setup();
    render(
      <QueryProvider>
        <BookListWithLoadMore initialPage={page('1', 'cursor-1')} />
      </QueryProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Charger plus' }));
    await waitFor(() =>
      expect(screen.getByRole('status', { hidden: true })).toHaveTextContent(
        'Aucun autre livre à charger.',
      ),
    );
  });
});
