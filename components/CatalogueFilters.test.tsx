import { PassThrough } from 'node:stream';
import { cleanup, render, screen } from '@testing-library/react';
import { connection } from 'next/server';
import { renderToPipeableStream } from 'react-dom/server.node';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getPublicationYearBounds } from '@/src/lib/books';
import { getGenres } from '@/src/lib/genres';
import CatalogueFilters from './CatalogueFilters';

vi.mock('next/server', () => ({
  connection: vi.fn(),
}));

vi.mock('@/src/lib/genres', () => ({
  getGenres: vi.fn(),
}));

vi.mock('@/src/lib/books', () => ({
  getPublicationYearBounds: vi.fn(),
}));

beforeEach(() => {
  vi.resetAllMocks();
});

afterEach(cleanup);

describe('CatalogueFilters', () => {
  it('displays the heading and fallback while the filters are loading', () => {
    vi.mocked(connection).mockReturnValue(new Promise<void>(() => {}));

    render(<CatalogueFilters />);

    expect(screen.getByRole('heading', { name: 'Filtres' })).toBeInTheDocument();
    expect(screen.getByText('Chargement des filtres...')).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Sujet' })).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Année de publication' })).not.toBeInTheDocument();
  });

  it('renders the genres and year bounds retrieved on the server', async () => {
    vi.mocked(connection).mockResolvedValue(undefined);
    vi.mocked(getGenres).mockResolvedValue([
      { id: '1', slug: 'fiction', name: 'Fiction', books: 12 },
    ]);
    vi.mocked(getPublicationYearBounds).mockResolvedValue({
      minYear: 1900,
      maxYear: 2020,
    });

    const html = await new Promise<string>((resolve, reject) => {
      const output = new PassThrough();
      let result = '';
      output.setEncoding('utf8');
      output.on('data', (chunk: string) => {
        result += chunk;
      });
      output.on('end', () => resolve(result));
      output.on('error', reject);

      const stream = renderToPipeableStream(<CatalogueFilters />, {
        onAllReady: () => stream.pipe(output),
        onError: reject,
      });
    });

    const document = new DOMParser().parseFromString(html, 'text/html');
    const fiction = document.querySelector('input[value="fiction"]');

    expect(fiction?.closest('label')?.textContent).toContain('Fiction');
    expect(fiction?.closest('label')?.textContent).toContain('[12]');
    expect(document.querySelector('input[name="yearFrom"]')?.getAttribute('value')).toBe('1900');
    expect(document.querySelector('input[name="yearTo"]')?.getAttribute('value')).toBe('2020');
    expect(getGenres).toHaveBeenCalledOnce();
    expect(getPublicationYearBounds).toHaveBeenCalledOnce();
  });
});
