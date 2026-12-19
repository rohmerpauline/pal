import { describe, expect, it, vi } from 'vitest';

const getBooks = vi.hoisted(() => vi.fn());
vi.mock('@/src/lib/books', () => ({
  getBooks,
  InvalidBooksParametersError: class InvalidBooksParametersError extends Error {},
}));

import { InvalidBooksParametersError } from '@/src/lib/books';
import { GET } from './route';

describe('GET /api/books', () => {
  it.each(['0', '51', '-1', '1.5', '', 'abc', '1e1'])(
    'rejects invalid limits: %s',
    async (limit) => {
      const response = await GET(new Request(`http://localhost/api/books?limit=${limit}`));
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ error: 'Invalid pagination parameters.' });
    },
  );

  it('rejects duplicate parameters', async () => {
    expect((await GET(new Request('http://localhost/api/books?limit=1&limit=2'))).status).toBe(400);
  });

  it('returns 400 for an invalid cursor', async () => {
    getBooks.mockRejectedValueOnce(new InvalidBooksParametersError('Invalid cursor.'));
    const response = await GET(new Request('http://localhost/api/books?cursor=abc'));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'Invalid cursor.' });
  });

  it('passes validated parameters to getBooks', async () => {
    getBooks.mockResolvedValueOnce({ books: [], nextCursor: null });
    const response = await GET(new Request('http://localhost/api/books?cursor=abc&limit=20'));
    expect(response.status).toBe(200);
    expect(getBooks).toHaveBeenCalledWith({ cursor: 'abc', limit: 20 });
    expect(await response.json()).toEqual({ books: [], nextCursor: null });
  });
});
