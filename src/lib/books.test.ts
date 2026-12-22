import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => {
  const query = {
    select: vi.fn(),
    include: vi.fn(),
    orderBy: vi.fn(),
    cursor: vi.fn(),
    limit: vi.fn(),
    all: vi.fn(),
    where: vi.fn(),
    aggregate: vi.fn(),
  };
  for (const method of [
    query.select,
    query.include,
    query.orderBy,
    query.cursor,
    query.limit,
    query.where,
  ]) {
    method.mockReturnValue(query);
  }
  return { query };
});

vi.mock('@/src/prisma/db', () => ({ db: { orm: { public: { Book: mocks.query } } } }));

import {
  decodeBookCursor,
  getBooks,
  getPublicationYearBounds,
  InvalidBooksParametersError,
} from './books';

const book = (id: string, title = 'Même titre') => ({
  id,
  title,
  firstPublishYear: null,
  coverId: null,
  authors: [],
  genres: [],
});

describe('getBooks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches one extra result and returns a composite cursor when another page exists', async () => {
    mocks.query.all.mockResolvedValue([book('1'), book('2'), book('3')]);
    const page = await getBooks({ limit: 2 });

    expect(mocks.query.limit).toHaveBeenCalledWith(3);
    expect(page.books.map(({ id }) => id)).toEqual(['1', '2']);
    expect(decodeBookCursor(page.nextCursor!)).toEqual({ title: 'Même titre', id: '2' });
  });

  it('uses both cursor fields and returns null for the final page', async () => {
    mocks.query.all.mockResolvedValue([book('3')]);
    const cursor = Buffer.from(JSON.stringify({ title: 'Même titre', id: '2' })).toString(
      'base64url',
    );
    const page = await getBooks({ cursor, limit: 2 });

    expect(mocks.query.cursor).toHaveBeenCalledWith({ title: 'Même titre', id: '2' });
    expect(page.nextCursor).toBeNull();
  });

  it('defaults to 7 results and handles empty and exact-sized pages', async () => {
    mocks.query.all.mockResolvedValueOnce([]).mockResolvedValueOnce([book('1'), book('2')]);
    expect(await getBooks()).toEqual({ books: [], nextCursor: null });
    expect(mocks.query.limit).toHaveBeenCalledWith(8);
    expect((await getBooks({ limit: 2 })).nextCursor).toBeNull();
  });

  describe('getPublicationYearBounds', () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('requests minimum and maximum years while excluding zero', async () => {
      const bounds = { minYear: 1900, maxYear: 2020 };
      mocks.query.aggregate.mockResolvedValueOnce(bounds);

      expect(await getPublicationYearBounds()).toEqual(bounds);

      const neq = vi.fn().mockReturnValue('exclude-zero');
      const filterYears = mocks.query.where.mock.calls[0][0];
      expect(filterYears({ firstPublishYear: { neq } })).toBe('exclude-zero');
      expect(neq).toHaveBeenCalledWith(0);

      const min = vi.fn().mockReturnValue('minimum');
      const max = vi.fn().mockReturnValue('maximum');
      const aggregateYears = mocks.query.aggregate.mock.calls[0][0];
      expect(aggregateYears({ min, max })).toEqual({
        minYear: 'minimum',
        maxYear: 'maximum',
      });
      expect(min).toHaveBeenCalledWith('firstPublishYear');
      expect(max).toHaveBeenCalledWith('firstPublishYear');
    });

    it('returns null bounds when no publication year is available', async () => {
      mocks.query.aggregate.mockResolvedValueOnce({ minYear: null, maxYear: null });

      await expect(getPublicationYearBounds()).resolves.toEqual({
        minYear: null,
        maxYear: null,
      });
    });

    it('propagates database errors', async () => {
      mocks.query.aggregate.mockRejectedValueOnce(new Error('Database unavailable'));

      await expect(getPublicationYearBounds()).rejects.toThrow('Database unavailable');
    });
  });

  it.each([0, 51, 1.5, NaN])('rejects invalid limits: %s', async (limit) => {
    await expect(getBooks({ limit })).rejects.toBeInstanceOf(InvalidBooksParametersError);
    expect(mocks.query.all).not.toHaveBeenCalled();
  });

  it.each(['', '!!!', 'e30', Buffer.from('{"id":"x"}').toString('base64url')])(
    'rejects invalid cursors: %s',
    async (cursor) => {
      await expect(getBooks({ cursor })).rejects.toBeInstanceOf(InvalidBooksParametersError);
      expect(mocks.query.all).not.toHaveBeenCalled();
    },
  );
});
