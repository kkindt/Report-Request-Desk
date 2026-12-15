import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Alert } from './Alert';

describe('Alert', () => {
  it('uses role="alert" for errors only', () => {
    const { rerender } = render(<Alert tone="error" title="The requests didn’t load" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Error: The requests didn’t load');
    rerender(<Alert tone="success" title="Request approved" />);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText('Success:')).toBeInTheDocument();
  });

  it('offers a named dismiss button when asked', async () => {
    const onDismiss = vi.fn();
    render(<Alert title="Saved" onDismiss={onDismiss} />);
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(onDismiss).toHaveBeenCalled();
  });
});
