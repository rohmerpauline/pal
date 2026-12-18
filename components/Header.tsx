import Link from 'next/link';
import { LuLibraryBig } from 'react-icons/lu';
import HeaderActions from './HeaderActions';
import HeaderNavigation from './HeaderNavigation';

const Header = () => (
  <header className="border-border border-b">
    <div className="mx-5 flex flex-col gap-4 py-5 lg:mx-20 lg:flex-row lg:items-center lg:gap-6">
      <div className="flex items-center">
        <Link href="/" aria-label="PAL, accueil" className="flex items-center gap-3">
          <LuLibraryBig aria-hidden="true" className="text-accent h-6 w-6 shrink-0" />
          <span className="font-display text-foreground text-2xl font-bold">PAL</span>
        </Link>
        <HeaderNavigation />
      </div>
      <HeaderActions />
    </div>
  </header>
);

export default Header;
