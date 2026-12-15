import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Stepper } from './Stepper';

const steps = [
  { id: 'a', label: 'Details' },
  { id: 'b', label: 'Format' },
  { id: 'c', label: 'Check and submit' },
];

describe('Stepper', () => {
  it('is an ordered list with the current step marked in ARIA and in words', () => {
    render(<Stepper steps={steps} currentIndex={1} label="Request form steps" />);
    expect(screen.getByRole('navigation', { name: 'Request form steps' })).toBeInTheDocument();
    const items = screen.getAllByRole('listitem');
    expect(items[1]).toHaveAttribute('aria-current', 'step');
    expect(items[0]).toHaveTextContent('DetailsDone');
    expect(items[2]).toHaveTextContent('Not started');
    expect(screen.getByText('Step 2 of 3')).toBeInTheDocument();
  });

  it('lets you go back to a finished step, never forward', async () => {
    const onStepSelect = vi.fn();
    render(<Stepper steps={steps} currentIndex={1} onStepSelect={onStepSelect} />);
    expect(screen.getAllByRole('button')).toHaveLength(1);
    await userEvent.click(screen.getByRole('button', { name: /Details/ }));
    expect(onStepSelect).toHaveBeenCalledWith(0);
  });
});
