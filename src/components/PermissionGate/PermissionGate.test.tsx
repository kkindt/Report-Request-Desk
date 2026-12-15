import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { allow, explain, hide } from '../../lib/permissions';
import { Button } from '../Button/Button';
import { PermissionGate } from './PermissionGate';

describe('PermissionGate', () => {
  it('renders the action when allowed', () => {
    render(<PermissionGate decision={allow()}><Button>Approve request</Button></PermissionGate>);
    expect(screen.getByRole('button', { name: 'Approve request' })).not.toHaveAttribute('aria-disabled');
  });

  it('removes the action entirely in hide mode', () => {
    render(<PermissionGate decision={hide()}><Button>Approve request</Button></PermissionGate>);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('keeps the action focusable with its reason in explain mode, and blocks it', async () => {
    const onClick = vi.fn();
    render(
      <PermissionGate decision={explain('Only an Admin can approve.')}>
        <Button onClick={onClick}>Approve request</Button>
      </PermissionGate>,
    );
    const button = screen.getByRole('button', { name: 'Approve request' });
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAccessibleDescription('Only an Admin can approve.');
    await userEvent.tab();
    expect(button).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).not.toHaveBeenCalled();
  });
});
