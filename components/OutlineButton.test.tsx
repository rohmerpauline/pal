import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import OutlineButton from './OutlineButton';

afterEach(cleanup);

describe('OutlineButton', () => {
  it('passes button props, contents and ref to the native button', async () => {
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(
      <OutlineButton ref={ref} onClick={onClick} className="custom-class">
        Cliquer
      </OutlineButton>,
    );

    const button = screen.getByRole('button', { name: 'Cliquer' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass('custom-class', 'border', 'bg-white');
    expect(ref.current).toBe(button);
    await user.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('supports disabling and an explicit submit type', () => {
    render(
      <OutlineButton disabled type="submit">
        Envoyer
      </OutlineButton>,
    );

    const button = screen.getByRole('button', { name: 'Envoyer' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('type', 'submit');
  });
});
