import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import SubjectFilter from './SubjectFilter';

afterEach(cleanup);

describe('SubjectFilter', () => {
  it('allows selecting a subject and displays its book count', async () => {
    const user = userEvent.setup();
    render(
      <SubjectFilter
        genres={[
          { id: '1', slug: 'fiction', name: 'Fiction', books: 12 },
          { id: '2', slug: 'fantasy', name: 'Fantasy', books: 0 },
        ]}
      />,
    );

    const subjects = screen.getByRole('group', { name: 'Sujet' });
    const fiction = within(subjects).getByRole('checkbox', { name: 'Fiction' });
    expect(fiction.closest('label')).toHaveTextContent('[12]');
    expect(
      within(subjects).getByRole('checkbox', { name: 'Fantasy' }).closest('label'),
    ).toHaveTextContent('[0]');

    await user.click(fiction);
    expect(fiction).toBeChecked();
  });
});
