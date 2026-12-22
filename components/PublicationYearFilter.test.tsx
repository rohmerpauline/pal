import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import PublicationYearFilter from './PublicationYearFilter';

afterEach(cleanup);

describe('PublicationYearFilter', () => {
  it('displays the publication year range and allows edition of the values', async () => {
    const user = userEvent.setup();
    render(<PublicationYearFilter minYear={1900} maxYear={2020} />);

    const years = screen.getByRole('group', { name: 'Année de publication' });
    const from = within(years).getByRole('spinbutton', { name: 'De' });
    const to = within(years).getByRole('spinbutton', { name: 'À' });

    expect(from).toHaveValue(1900);
    expect(to).toHaveValue(2020);
    for (const input of [from, to]) {
      expect(input).toHaveAttribute('min', '1900');
      expect(input).toHaveAttribute('max', '2020');
    }

    await user.clear(from);
    await user.type(from, '1950');
    await user.clear(to);
    await user.type(to, '2000');
    expect(from).toHaveValue(1950);
    expect(to).toHaveValue(2000);
  });

  it('handles a single available year', () => {
    render(<PublicationYearFilter minYear={2000} maxYear={2000} />);

    expect(screen.getByRole('spinbutton', { name: 'De' })).toHaveValue(2000);
    expect(screen.getByRole('spinbutton', { name: 'À' })).toHaveValue(2000);
  });

  it('leaves the inputs empty and unbounded when no years are available', () => {
    render(<PublicationYearFilter minYear={null} maxYear={null} />);

    for (const input of screen.getAllByRole('spinbutton')) {
      expect(input).toHaveValue(null);
      expect(input).not.toHaveAttribute('min');
      expect(input).not.toHaveAttribute('max');
    }
  });
});
