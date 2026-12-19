import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => {
  const query = {
    select: vi.fn(),
    include: vi.fn(),
    orderBy: vi.fn(),
    cursor: vi.fn(),
    limit: vi.fn(),
    all: vi.fn(),
  };
  for (const method of [query.select, query.include, query.orderBy, query.cursor, query.limit]) {
    method.mockReturnValue(query);
  }
  return { query };
});

vi.mock('@/src/prisma/db', () => ({ db: { orm: { public: { Book: mocks.query } } } }));

import { decodeBookCursor, getBooks, InvalidBooksParametersError } from './books';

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

  it('defaults to 20 results and handles empty and exact-sized pages', async () => {
    mocks.query.all.mockResolvedValueOnce([]).mockResolvedValueOnce([book('1'), book('2')]);
    expect(await getBooks()).toEqual({ books: [], nextCursor: null });
    expect(mocks.query.limit).toHaveBeenCalledWith(21);
    expect((await getBooks({ limit: 2 })).nextCursor).toBeNull();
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
