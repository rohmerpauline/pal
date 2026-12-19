import type { BookListItem } from '@/src/lib/books';
import BookRow from './BookRow';

type BookListProps = {
  books: BookListItem[];
};

const BookList = ({ books }: BookListProps) => {
  if (books.length === 0) {
    return <p>Aucun livre dans le catalogue pour le moment.</p>;
  }

  return (
    <ul className="my-5">
      {books.map((book) => (
        <li key={book.id}>
          <BookRow
            title={book.title}
            author={
              book.authors.flatMap(({ author }) => (author ? [author.name] : [])).join(', ') ||
              'Auteur inconnu'
            }
            firstPublishYear={book.firstPublishYear ?? 0}
            genre={book.genres.flatMap(({ genre }) => (genre ? [genre.name] : [])).join(', ')}
            coverId={book.coverId}
          />
        </li>
      ))}
    </ul>
  );
};

export default BookList;
