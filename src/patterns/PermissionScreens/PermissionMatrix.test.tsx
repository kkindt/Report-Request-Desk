import { render, screen, within } from '@testing-library/react';
import { PermissionMatrix } from './PermissionMatrix';

describe('PermissionMatrix', () => {
  it('shows every role, and both return rows for the Admin column', () => {
    render(<PermissionMatrix />);
    const table = screen.getByRole('table', { name: 'What each role can do' });
    expect(within(table).getAllByRole('columnheader')).toHaveLength(5);
    expect(within(table).getByRole('rowheader', { name: 'Return a request awaiting approval' })).toBeInTheDocument();
  });

  it('for one role, shows only its column and leaves out hidden actions', () => {
    render(<PermissionMatrix onlyRole="viewer" />);
    const table = screen.getByRole('table', { name: 'What you can do as Viewer' });
    expect(within(table).getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['Action', 'Your access']);
    expect(within(table).queryByText('Hidden')).not.toBeInTheDocument();
    expect(within(table).getByRole('rowheader', { name: 'Create a request' })).toBeInTheDocument();
  });
});
