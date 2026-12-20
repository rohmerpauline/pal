import { GENRES } from '@/src/lib/openlibrary/genres';

const SubjectFilter = () => (
  <fieldset>
    <legend className="font-display font-bold">Sujet</legend>
    <div className="mt-3 flex max-h-52 max-w-xs flex-col gap-3 overflow-y-auto md:max-h-none md:max-w-none md:flex-row md:flex-wrap md:gap-4 md:overflow-visible">
      {GENRES.map((genre) => (
        <label key={genre.slug} className="text-md flex h-8 shrink-0 items-center gap-2 md:w-48">
          <input
            type="checkbox"
            name="subject"
            value={genre.slug}
            className="accent-accent focus-visible:outline-accent h-4 w-4 focus-visible:outline-2 focus-visible:outline-offset-2"
          />
          <span className="min-w-0 flex-1 truncate">{genre.name}</span>
          <span aria-hidden="true" className="text-muted">
            [N]
          </span>
        </label>
      ))}
    </div>
  </fieldset>
);

export default SubjectFilter;
