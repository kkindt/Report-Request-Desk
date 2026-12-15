import { act, render, screen } from '@testing-library/react';
import { FilterBar, resultText } from './FilterBar';

describe('FilterBar', () => {
  it('words the count for all and some results', () => {
    expect(resultText(20, 20, 'requests')).toBe('Showing all 20 requests');
    expect(resultText(3, 20, 'requests')).toBe('Showing 3 of 20 requests');
  });

  it('is a named search landmark whose spoken count waits for a pause', () => {
    vi.useFakeTimers();
    const { rerender } = render(<FilterBar label="Filter requests" resultCount={20} totalCount={20} noun="requests"><span /></FilterBar>);
    expect(screen.getByRole('search', { name: 'Filter requests' })).toBeInTheDocument();
    rerender(<FilterBar label="Filter requests" resultCount={4} totalCount={20} noun="requests"><span /></FilterBar>);
    expect(screen.getByRole('status')).toHaveTextContent('Showing all 20 requests');
    act(() => vi.advanceTimersByTime(600));
    expect(screen.getByRole('status')).toHaveTextContent('Showing 4 of 20 requests');
    vi.useRealTimers();
  });
});
