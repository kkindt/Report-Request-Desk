import { render, screen } from '@testing-library/react';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('says what happened at the chosen heading level, and what to do next', () => {
    render(
      <EmptyState title="No requests yet" headingLevel={2} action={<button type="button">Create a request</button>}>
        <p>Requests you create appear here.</p>
      </EmptyState>,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'No requests yet' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create a request' })).toBeInTheDocument();
  });
});
