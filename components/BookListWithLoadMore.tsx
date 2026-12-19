'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useEffect, useRef, useState } from 'react';
import type { BookPage } from '@/src/lib/books';
import BookList from './BookList';
import OutlineButton from './OutlineButton';

async function fetchBooks(cursor: string | null): Promise<BookPage> {
  const { data } = await axios.get<BookPage>('/api/books', {
    params: cursor === null ? {} : { cursor },
  });
  return data;
}

export default function BookListWithLoadMore({ initialPage }: { initialPage: BookPage }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const restoreFocus = useRef(false);
  const [announcement, setAnnouncement] = useState('');

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isFetchNextPageError } =
    useInfiniteQuery({
      queryKey: ['books'],
      queryFn: ({ pageParam }) => fetchBooks(pageParam),
      initialPageParam: null as string | null,
      initialData: { pages: [initialPage], pageParams: [null] },
      getNextPageParam: (lastPage) => lastPage.nextCursor,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      retry: false,
    });

  useEffect(() => {
    if (!isFetchingNextPage && restoreFocus.current) {
      restoreFocus.current = false;
      if (
        document.activeElement === document.body ||
        document.activeElement === buttonRef.current
      ) {
        (buttonRef.current ?? statusRef.current)?.focus();
      }
    }
  }, [isFetchingNextPage, hasNextPage]);

  const loadMore = async () => {
    restoreFocus.current = document.activeElement === buttonRef.current;
    setAnnouncement('');
    const result = await fetchNextPage();
    if (result.isSuccess && result.data) {
      setAnnouncement(
        result.data.pages[result.data.pages.length - 1].books.length > 0
          ? "D'autres livres ont été chargés."
          : 'Aucun autre livre à charger.',
      );
    }
  };

  return (
    <>
      <BookList books={data.pages.flatMap((page) => page.books)} />
      {isFetchNextPageError && (
        <p role="alert" className="mb-3">
          Impossible de charger les livres. Réessayer.
        </p>
      )}
      {hasNextPage && (
        <div className="flex justify-center">
          <OutlineButton ref={buttonRef} disabled={isFetchingNextPage} onClick={loadMore}>
            {isFetchingNextPage ? 'Chargement...' : 'Charger plus'}
          </OutlineButton>
        </div>
      )}
      <p ref={statusRef} tabIndex={-1} role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </>
  );
}
