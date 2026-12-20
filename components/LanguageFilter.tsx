import { LuChevronDown } from 'react-icons/lu';

const LanguageFilter = () => (
  <div>
    <label htmlFor="catalogue-language" className="font-display block font-bold">
      Langue
    </label>
    <div className="relative mt-3 inline-block">
      <select
        id="catalogue-language"
        name="language"
        defaultValue=""
        className="border-border-strong focus-visible:outline-accent appearance-none rounded-lg border bg-white py-2 pr-10 pl-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 forced-colors:appearance-auto"
      >
        <option value="">Toutes les langues</option>
        <option value="en">Anglais</option>
        <option value="fr">Français</option>
      </select>
      <LuChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 forced-colors:hidden"
      />
    </div>
  </div>
);

export default LanguageFilter;
