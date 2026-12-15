import { render, screen } from '@testing-library/react';
import { StatusBadge } from './StatusBadge';

describe('StatusBadge', () => {
  it('carries a text label and a decorative icon', () => {
    const { container } = render(<StatusBadge tone="success">Approved</StatusBadge>);
    expect(screen.getByText('Approved')).toBeInTheDocument();
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});
