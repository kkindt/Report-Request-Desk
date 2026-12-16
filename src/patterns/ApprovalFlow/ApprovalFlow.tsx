import { useId, useState } from 'react';
import { Button, type ButtonVariant } from '../../components/Button/Button';
import { Dialog } from '../../components/Dialog/Dialog';
import { StatusBadge } from '../../components/StatusBadge/StatusBadge';
import { Stepper } from '../../components/Stepper/Stepper';
import { TextArea } from '../../components/TextField/TextField';
import {
  actionLabels,
  can,
  nextStepText,
  roleInfo,
  roleThatCan,
  type Role,
  statusMeta,
  type Actor,
  type VisibleRequest,
  type WorkflowAction,
} from '../requests/domain';
import { LockIcon } from '../../lib/icons';
import './ApprovalFlow.css';

export interface ApprovalFlowProps {
  request: VisibleRequest;
  actor: Actor;
  /** Called after any confirmation. The parent applies the change and shows a toast. */
  onAction: (action: WorkflowAction, note?: string) => void;
  /** Section heading. Change it when more than one flow is on a page, so their landmarks have unique names. */
  title?: string;
  /**
   * Demo only: when given, each group of unavailable actions offers a button
   * that switches to a role that can take them.
   */
  onTryAs?: (role: Role) => void;
}

const stagesFor = (status: VisibleRequest['status']) => [
  { id: 'draft', label: 'Draft' },
  { id: 'in_review', label: 'Review' },
  { id: 'awaiting_approval', label: 'Approval' },
  {
    id: 'decided',
    label: 'Decision',
    // Say how the request ended, so a rejection never reads as a success.
    outcome: status === 'rejected' ? { text: 'Rejected', negative: true } : status === 'approved' ? { text: 'Approved' } : undefined,
  },
];

const stageIndex = (status: VisibleRequest['status']) =>
  ({ draft: 0, in_review: 1, awaiting_approval: 2, approved: 4, rejected: 4 })[status];

/** Actions that need a note, and what the note is for. */
const noteActions: Partial<Record<WorkflowAction, { label: string; hint: string; required: boolean }>> = {
  returnToRequester: { label: 'What needs to change?', hint: 'The requester sees this note.', required: true },
  reject: { label: 'Reason for rejecting', hint: 'The requester sees this reason.', required: true },
  approve: { label: 'Note for the requester', hint: 'Optional.', required: false },
};

const order: Array<{ action: WorkflowAction; variant: ButtonVariant }> = [
  { action: 'submit', variant: 'primary' },
  { action: 'sendForApproval', variant: 'primary' },
  { action: 'approve', variant: 'primary' },
  { action: 'returnToRequester', variant: 'secondary' },
  { action: 'reject', variant: 'danger' },
];

/**
 * The approval workflow: draft, submit, review, approve or reject. Shows
 * where the request is, who acts next, and each action the current role can
 * see. Actions a role can't take but should know about stay on screen with
 * the reason. Decisions are confirmed in a dialog; a rejection or a return
 * needs a reason.
 */
export function ApprovalFlow({ request, actor, onAction, title = 'Approval', onTryAs }: ApprovalFlowProps) {
  const headingId = useId();
  const [pending, setPending] = useState<WorkflowAction | null>(null);
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState<string>();
  const meta = statusMeta[request.status];
  const decisions = order.map((item) => ({ ...item, decision: can(actor, item.action, request) }));
  const allowed = decisions.filter((d) => d.decision.allowed);
  // Locked actions that share a reason are shown together with that reason
  // once, so a role with nothing to do doesn't face a wall of repeated text.
  const locked: Array<{ reason: string; actions: WorkflowAction[] }> = [];
  for (const { action, decision } of decisions) {
    if (decision.allowed || decision.mode !== 'explain') continue;
    const group = locked.find((g) => g.reason === decision.reason);
    if (group) group.actions.push(action);
    else locked.push({ reason: decision.reason, actions: [action] });
  }

  function open(action: WorkflowAction) {
    setPending(action);
    setNote('');
    setNoteError(undefined);
  }

  function close() {
    setPending(null);
  }

  function confirm() {
    if (!pending) return;
    const noteRule = noteActions[pending];
    if (noteRule?.required && !note.trim()) {
      setNoteError(pending === 'reject' ? 'Enter a reason for rejecting the request' : 'Say what needs to change');
      return;
    }
    const action = pending;
    setPending(null);
    onAction(action, note);
  }

  const noteRule = pending ? noteActions[pending] : undefined;

  return (
    <section className="ui-approval" aria-labelledby={headingId}>
      <div className="ui-approval__header">
        <h2 id={headingId} className="ui-approval__title">{title}</h2>
        <StatusBadge tone={meta.tone} icon={meta.icon}>{meta.label}</StatusBadge>
      </div>
      <Stepper steps={stagesFor(request.status)} currentIndex={stageIndex(request.status)} label={`${title} progress`} />
      <p className="ui-approval__next">
        <strong>Next step: </strong>
        {nextStepText[request.status]}
      </p>
      {allowed.length > 0 && (
        <div className="ui-approval__actions">
          {allowed.map(({ action, variant }) => (
            <Button key={action} variant={variant} onClick={() => open(action)}>
              {actionLabels[action].button}
            </Button>
          ))}
        </div>
      )}
      {allowed.length === 0 && (
        <p className="ui-approval__none">There is nothing for your role to do on this request right now.</p>
      )}
      {locked.map((group, index) => (
        <div key={group.reason} className="ui-approval__locked">
          <div className="ui-approval__locked-actions">
            {group.actions.map((action) => (
              <Button key={action} aria-disabled aria-describedby={`${headingId}-locked-${index}`}>
                {actionLabels[action].button}
              </Button>
            ))}
          </div>
          <p id={`${headingId}-locked-${index}`} className="ui-button__reason">
            <LockIcon size={16} />
            {group.reason}
          </p>
          {onTryAs && <TryAs role={roleThatCan(group.actions[0], request)} onTryAs={onTryAs} />}
        </div>
      ))}

      <Dialog
        open={pending !== null}
        onClose={close}
        title={pending ? `${actionLabels[pending].button}?` : ''}
        description={pending ? `“${request.title}” will move to the next step. You can’t undo this in the demo.` : undefined}
        footer={
          <>
            <Button onClick={close}>Cancel</Button>
            <Button variant={pending === 'reject' ? 'danger' : 'primary'} onClick={confirm}>
              {pending ? actionLabels[pending].button : 'Confirm'}
            </Button>
          </>
        }
      >
        {noteRule && (
          <TextArea
            id="approval-note"
            label={noteRule.label}
            hint={noteRule.hint}
            required={noteRule.required}
            optional={!noteRule.required}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            error={noteError}
            rows={3}
          />
        )}
      </Dialog>
    </section>
  );
}

function TryAs({ role, onTryAs }: { role?: Role; onTryAs: (role: Role) => void }) {
  if (!role) return null;
  return (
    <Button variant="quiet" size="sm" className="ui-approval__try" onClick={() => onTryAs(role)}>
      Switch to {roleInfo(role).label} to try it
    </Button>
  );
}
