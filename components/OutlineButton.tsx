import type { ComponentProps } from 'react';

const OutlineButton = ({ type = 'button', className = '', ...props }: ComponentProps<'button'>) => (
  <button
    type={type}
    className={`border-border-strong focus-visible:outline-accent inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border bg-white px-4 py-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 ${className}`}
    {...props}
  />
);

export default OutlineButton;
