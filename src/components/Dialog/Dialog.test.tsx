import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Dialog } from './Dialog';

function Harness({ onClose = () => {} }: { onClose?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>Approve request</button>
      <Dialog
        open={open}
        onClose={() => {
          onClose();
          setOpen(false);
        }}
        title="Approve request?"
        description="The request will be marked approved."
        footer={<button type="button" onClick={() => setOpen(false)}>Cancel</button>}
      />
    </>
  );
}

describe('Dialog', () => {
  it('opens as a modal named by its title and described by its text', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Approve request' }));
    const dialog = screen.getByRole('dialog', { name: 'Approve request?' });
    expect(dialog).toHaveAttribute('open');
    expect(dialog).toHaveAccessibleDescription('The request will be marked approved.');
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
  });

  it('closes on Escape and returns focus to the opener', async () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    const opener = screen.getByRole('button', { name: 'Approve request' });
    await userEvent.click(opener);
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it('returns focus to the opener after a footer action closes it', async () => {
    render(<Harness />);
    const opener = screen.getByRole('button', { name: 'Approve request' });
    await userEvent.click(opener);
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(opener).toHaveFocus();
  });
});
