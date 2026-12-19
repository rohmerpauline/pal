import { LuPlus } from 'react-icons/lu';
import OutlineButton from './OutlineButton';

const AddToPileButton = () => (
  <OutlineButton>
    <LuPlus aria-hidden="true" className="h-3 w-3" />
    Ajouter à ma pile
  </OutlineButton>
);

export default AddToPileButton;
