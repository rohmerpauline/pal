import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getGenres } from './genres';

const mocks = vi.hoisted(() => {
  const query = {
    select: vi.fn(),
    include: vi.fn(),
    orderBy: vi.fn(),
    all: vi.fn(),
  };

  query.select.mockReturnValue(query);
  query.include.mockReturnValue(query);
  query.orderBy.mockReturnValue(query);

  return { query };
});

vi.mock('@/src/prisma/db', () => ({
  db: {
    orm: {
      public: {
        Genre: mocks.query,
      },
    },
  },
}));

describe('getGenres', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('requests genre fields, book counts and alphabetical order', async () => {
    const genres = [
      { id: '1', slug: 'fantasy', name: 'Fantasy', books: 0 },
      { id: '2', slug: 'fiction', name: 'Fiction', books: 12 },
    ];

    mocks.query.all.mockResolvedValueOnce(genres);

    const result = await getGenres();

    expect(mocks.query.select).toHaveBeenCalledWith('id', 'slug', 'name');
    expect(mocks.query.include).toHaveBeenCalledWith('books', expect.any(Function));
    expect(mocks.query.orderBy).toHaveBeenCalledWith(expect.any(Function));
    expect(mocks.query.all).toHaveBeenCalledOnce();
    expect(result).toEqual(genres);

    // Check that the callback requests a book count.
    const count = vi.fn().mockReturnValue(12);
    const countBooks = mocks.query.include.mock.calls[0][1];

    expect(countBooks({ count })).toBe(12);
    expect(count).toHaveBeenCalledOnce();

    // Check that the callback sorts by name in ascending order.
    const asc = vi.fn().mockReturnValue('ascending');
    const orderGenres = mocks.query.orderBy.mock.calls[0][0];

    expect(orderGenres({ name: { asc } })).toBe('ascending');
    expect(asc).toHaveBeenCalledOnce();
  });

  it('returns an empty list when there are no genres', async () => {
    mocks.query.all.mockResolvedValueOnce([]);

    await expect(getGenres()).resolves.toEqual([]);
  });

  it('propagates database errors', async () => {
    const error = new Error('Database unavailable');
    mocks.query.all.mockRejectedValueOnce(error);

    await expect(getGenres()).rejects.toThrow('Database unavailable');
  });
});
