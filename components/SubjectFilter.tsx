import { GenreWithCount } from '@/src/lib/genres';
interface SubjectFilterProps {
  genres: GenreWithCount[];
}

const SubjectFilter = ({ genres }: SubjectFilterProps) => (
  <fieldset>
    <legend className="font-display font-bold">Sujet</legend>
    <div className="mt-3 flex max-h-52 max-w-xs flex-col gap-3 overflow-y-auto">
      {genres.map((genre) => (
        <label key={genre.id} className="text-md flex h-8 shrink-0 items-center gap-2">
          <input
            type="checkbox"
            name="subject"
            value={genre.slug}
            className="accent-accent focus-visible:outline-accent h-4 w-4 focus-visible:outline-2 focus-visible:outline-offset-2"
          />
          <span className="min-w-0 flex-1 truncate">{genre.name}</span>
          <span aria-hidden="true" className="text-muted">
            [{genre.books}]
          </span>
        </label>
      ))}
    </div>
  </fieldset>
);

export default SubjectFilter;
