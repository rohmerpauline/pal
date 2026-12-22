interface PublicationYearFilterProps {
  minYear: number | null;
  maxYear: number | null;
}

const PublicationYearFilter = ({ minYear, maxYear }: PublicationYearFilterProps) => (
  <fieldset>
    <legend className="font-display font-bold">Année de publication</legend>
    <div className="mt-3 flex flex-wrap gap-4">
      <label className="flex flex-col gap-2 text-sm">
        De
        <input
          type="number"
          name="yearFrom"
          defaultValue={minYear ?? undefined}
          min={minYear ?? undefined}
          max={maxYear ?? undefined}
          className="border-border-strong focus-visible:outline-accent w-28 rounded-lg border bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2"
        />
      </label>
      <label className="flex flex-col gap-2 text-sm">
        À
        <input
          type="number"
          name="yearTo"
          defaultValue={maxYear ?? undefined}
          min={minYear ?? undefined}
          max={maxYear ?? undefined}
          className="border-border-strong focus-visible:outline-accent w-28 rounded-lg border bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2"
        />
      </label>
    </div>
  </fieldset>
);

export default PublicationYearFilter;
