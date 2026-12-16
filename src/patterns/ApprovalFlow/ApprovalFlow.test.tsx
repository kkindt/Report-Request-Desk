import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { visibleRequests, type Actor } from '../requests/domain';
import { sampleRequests } from '../requests/sampleRequests';
import { ApprovalFlow } from './ApprovalFlow';

const awaiting = sampleRequests.find((r) => r.status === 'awaiting_approval')!;

function setup(actor: Actor) {
  const onAction = vi.fn();
  render(<ApprovalFlow request={visibleRequests(actor, [awaiting])[0]} actor={actor} onAction={onAction} />);
  return onAction;
}

describe('ApprovalFlow', () => {
  it('shows a Reviewer the Admin-only actions with the reason, and blocks them', async () => {
    const onAction = setup({ role: 'reviewer', name: 'Riley Sample (demo)' });
    const approve = screen.getByRole('button', { name: 'Approve request' });
    expect(approve).toHaveAttribute('aria-disabled', 'true');
    expect(approve).toHaveAccessibleDescription(/Only an Admin can approve or reject/);
    await userEvent.click(approve);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onAction).not.toHaveBeenCalled();
  });

  it('asks an Admin for a reason before rejecting', async () => {
    const onAction = setup({ role: 'admin', name: 'Morgan Placeholder (demo)' });
    await userEvent.click(screen.getByRole('button', { name: 'Reject request' }));
    const dialog = screen.getByRole('dialog', { name: 'Reject request?' });
    const confirm = screen.getAllByRole('button', { name: 'Reject request' }).find((b) => dialog.contains(b))!;
    await userEvent.click(confirm);
    expect(screen.getByRole('textbox', { name: /Reason for rejecting/ })).toBeInvalid();
    expect(onAction).not.toHaveBeenCalled();
    await userEvent.type(screen.getByRole('textbox', { name: /Reason for rejecting/ }), 'Duplicate');
    await userEvent.click(confirm);
    expect(onAction).toHaveBeenCalledWith('reject', 'Duplicate');
  });
});

describe('ApprovalFlow outcomes and locked actions', () => {
  it('shows a rejected request as rejected, not as all done', () => {
    const rejected = sampleRequests.find((r) => r.status === 'rejected')!;
    const actor: Actor = { role: 'admin', name: 'Morgan Placeholder (demo)' };
    render(<ApprovalFlow request={visibleRequests(actor, [rejected])[0]} actor={actor} onAction={vi.fn()} />);
    const steps = screen.getAllByRole('listitem');
    expect(steps[3]).toHaveTextContent('DecisionRejected');
  });

  it('gives locked actions that share a reason one reason line', () => {
    setup({ role: 'reviewer', name: 'Riley Sample (demo)' });
    const approve = screen.getByRole('button', { name: 'Approve request' });
    const reject = screen.getByRole('button', { name: 'Reject request' });
    expect(approve.getAttribute('aria-describedby')).toBe(reject.getAttribute('aria-describedby'));
    expect(screen.getAllByText(/Only an Admin can approve or reject/)).toHaveLength(1);
  });
});

describe('ApprovalFlow demo role shortcut', () => {
  it('offers to switch to a role that can take the locked actions', async () => {
    const onTryAs = vi.fn();
    const actor: Actor = { role: 'reviewer', name: 'Riley Sample (demo)' };
    render(<ApprovalFlow request={visibleRequests(actor, [awaiting])[0]} actor={actor} onAction={vi.fn()} onTryAs={onTryAs} />);
    await userEvent.click(screen.getByRole('button', { name: 'Switch to Admin to try it' }));
    expect(onTryAs).toHaveBeenCalledWith('admin');
  });
});
