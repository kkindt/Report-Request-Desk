import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';

describe('Button', () => {
  it('is a native button that runs onClick by mouse and keyboard', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Submit request</Button>);
    const button = screen.getByRole('button', { name: 'Submit request' });
    expect(button).toHaveAttribute('type', 'button');
    await userEvent.click(button);
    button.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('with disabledReason stays focusable, explains itself and blocks activation', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick} disabledReason="Only an Admin can approve.">Approve request</Button>);
    const button = screen.getByRole('button', { name: 'Approve request' });
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).not.toBeDisabled();
    expect(button).toHaveAccessibleDescription('Only an Admin can approve.');
    await userEvent.tab();
    expect(button).toHaveFocus();
    await userEvent.click(button);
    await userEvent.keyboard('{Enter}');
    expect(onClick).not.toHaveBeenCalled();
  });

  it('blocks activation while loading and says it is working', async () => {
    const onClick = vi.fn();
    render(<Button loading onClick={onClick}>Submit request</Button>);
    const button = screen.getByRole('button', { name: 'Submit request (working)' });
    expect(button).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});
