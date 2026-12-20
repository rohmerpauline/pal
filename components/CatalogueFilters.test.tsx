import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { GENRES } from '@/src/lib/openlibrary/genres';
import CatalogueFilters from './CatalogueFilters';

afterEach(cleanup);

describe('CatalogueFilters', () => {
  it('displays the subject, language and publication year filters', async () => {
    const user = userEvent.setup();
    render(<CatalogueFilters />);

    expect(screen.getByRole('heading', { name: 'Filtres' })).toBeInTheDocument();
    const subjects = screen.getByRole('group', { name: 'Sujet' });
    expect(within(subjects).getAllByRole('checkbox')).toHaveLength(GENRES.length);
    for (const genre of GENRES) {
      const checkbox = within(subjects).getByRole('checkbox', { name: genre.name });
      expect(checkbox.closest('label')).toHaveTextContent('[N]');
    }
    await user.click(within(subjects).getByRole('checkbox', { name: 'Fiction' }));
    expect(within(subjects).getByRole('checkbox', { name: 'Fiction' })).toBeChecked();

    const language = screen.getByRole('combobox', { name: 'Langue' });
    expect(language).toHaveValue('');
    expect(
      within(language)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(['Toutes les langues', 'Anglais', 'Français']);
    await user.selectOptions(language, 'fr');
    expect(language).toHaveValue('fr');

    const years = screen.getByRole('group', { name: 'Année de publication' });
    await user.type(within(years).getByRole('spinbutton', { name: 'De' }), '1900');
    await user.type(within(years).getByRole('spinbutton', { name: 'À' }), '2000');
    expect(within(years).getByRole('spinbutton', { name: 'De' })).toHaveValue(1900);
    expect(within(years).getByRole('spinbutton', { name: 'À' })).toHaveValue(2000);
  });
});
