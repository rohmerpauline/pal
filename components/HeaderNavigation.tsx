'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navigationItems = [
  { label: 'Catalogue', href: '/' },
  { label: 'Ma pile', href: '/ma-pile' },
] as const;

const HeaderNavigation = () => {
  const pathname = usePathname();

  return (
    <nav aria-label="Navigation principale" className="ml-4 flex shrink-0 items-center gap-2">
      {navigationItems.map(({ label, href }) => {
        const isActive = pathname === href;

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? 'page' : undefined}
            className={`text-md rounded-md px-3 py-2 font-semibold transition-colors sm:px-3 ${
              isActive
                ? 'bg-accent-soft text-accent'
                : 'text-foreground hover:bg-surface hover:text-accent'
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
};

export default HeaderNavigation;
