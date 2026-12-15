import { act, render, screen } from '@testing-library/react';
import { useEffect } from 'react';
import { ToastProvider, useToast } from './Toast';

const handle: { show: ReturnType<typeof useToast>['show'] } = { show: () => {} };
function Grab() {
  const { show } = useToast();
  useEffect(() => {
    handle.show = show;
  }, [show]);
  return null;
}
const show: ReturnType<typeof useToast>['show'] = (...args) => handle.show(...args);

describe('Toast', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('puts messages in a polite status region that exists before they arrive', () => {
    render(<ToastProvider><Grab /></ToastProvider>);
    const region = screen.getByRole('status', { name: 'Notifications' });
    expect(region).toHaveAttribute('aria-live', 'polite');
    act(() => show('Request submitted'));
    expect(region).toHaveTextContent('Success: Request submitted');
  });

  it('dismisses success toasts after the duration but keeps errors', () => {
    render(<ToastProvider duration={1000}><Grab /></ToastProvider>);
    act(() => {
      show('Request submitted');
      show('The request couldn’t be saved', { tone: 'error' });
    });
    act(() => vi.advanceTimersByTime(1500));
    expect(screen.queryByText('Request submitted')).not.toBeInTheDocument();
    expect(screen.getByText('The request couldn’t be saved')).toBeInTheDocument();
  });
});
