import { LuPlus } from 'react-icons/lu';

const AddToPileButton = () => (
  <button
    type="button"
    className="border-border-strong focus-visible:outline-accent inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border bg-white px-4 py-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2"
  >
    <LuPlus aria-hidden="true" className="h-3 w-3" />
    Ajouter à ma pile
  </button>
);

export default AddToPileButton;
