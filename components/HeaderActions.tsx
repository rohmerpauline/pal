'use client';

import { usePathname } from 'next/navigation';
import CatalogueSearch from './CatalogueSearch';
import SignInControl from './SignInControl';

const HeaderActions = () => {
  const pathname = usePathname();

  if (pathname !== '/') {
    return (
      <div className="flex w-full justify-end lg:ml-auto lg:w-auto">
        <SignInControl />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-5 md:flex-row md:items-center lg:ml-auto lg:min-w-0 lg:flex-1">
      <CatalogueSearch />
      <SignInControl />
    </div>
  );
};

export default HeaderActions;
