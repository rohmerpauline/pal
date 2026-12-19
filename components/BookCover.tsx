import Image from 'next/image';

type BookCoverProps = {
  title: string;
  coverId?: number | null;
};

const BookCover = ({ title, coverId }: BookCoverProps) =>
  coverId != null ? (
    <Image
      src={`https://covers.openlibrary.org/b/id/${coverId}-M.jpg`}
      alt={`Couverture de ${title}`}
      width={52}
      height={80}
      className="h-22 w-15 shrink-0 rounded-sm object-contain"
    />
  ) : (
    <div
      aria-hidden="true"
      className="bg-accent flex h-22 w-15 shrink-0 items-end overflow-hidden rounded-sm p-1"
    >
      <p className="font-display wrap-break-words line-clamp-4 text-[10px] font-extrabold text-white">
        {title}
      </p>
    </div>
  );

export default BookCover;
