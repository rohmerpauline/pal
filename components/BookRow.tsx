import AddToPileButton from './AddToPileButton';
import BookCover from './BookCover';

type BookRowProps = {
  title: string;
  author: string;
  firstPublishYear: number;
  genre: string;
  coverId?: number | null;
};

const BookRow = ({ title, author, firstPublishYear, genre, coverId }: BookRowProps) => (
  <div className="border-t-accent-soft flex flex-wrap items-center gap-4 border-t px-3 py-3">
    <BookCover title={title} coverId={coverId} />
    <div className="min-w-0 flex-1">
      <h2 className="font-display text-lg font-bold">{title}</h2>
      <p className="text-muted text-sm font-medium">
        {author} · {firstPublishYear === 0 ? '-' : firstPublishYear}
      </p>
      {genre && <p className="text-muted text-xs font-medium">{genre}</p>}
    </div>
    <AddToPileButton />
  </div>
);

export default BookRow;
