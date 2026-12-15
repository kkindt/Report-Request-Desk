import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { ToastProvider, useToast } from '../../components/Toast/Toast';
import { actionLabels, applyAction, roleInfo, visibleRequests, type ReportRequest, type Role } from '../requests/domain';
import { sampleRequests } from '../requests/sampleRequests';
import { ApprovalFlow } from './ApprovalFlow';

const byStatus = (status: ReportRequest['status']) => sampleRequests.find((r) => r.status === status)!;

function Live({ as: role, start }: { as: Role; start: ReportRequest }) {
  const [request, setRequest] = useState(start);
  const toast = useToast();
  const actor = { role, name: role === 'requester' ? start.requester : roleInfo(role).person };
  const visible = visibleRequests(actor, [request])[0];
  if (!visible) return <p>This role can’t see this request.</p>;
  return (
    <ApprovalFlow
      request={visible}
      actor={actor}
      onAction={(action, note) => {
        setRequest(applyAction(request, action, actor, note));
        toast.show(actionLabels[action].done);
      }}
    />
  );
}

const meta = preview.meta({
  title: 'Patterns/Approval workflow',
  component: ApprovalFlow,
  decorators: [(Story) => <ToastProvider><div style={{ maxWidth: '32rem' }}><Story /></div></ToastProvider>],
  args: { request: byStatus('in_review'), actor: { role: 'reviewer', name: 'Riley Sample (demo)' }, onAction: () => {} },
});

export const RequesterSubmitsDraft = meta.story({ name: 'Requester: submit a draft', render: () => <Live as="requester" start={byStatus('draft')} /> });
export const ReviewerChecks = meta.story({ name: 'Reviewer: send for approval or return', render: () => <Live as="reviewer" start={byStatus('in_review')} /> });
export const AdminDecides = meta.story({ name: 'Admin: approve or reject', render: () => <Live as="admin" start={byStatus('awaiting_approval')} /> });
export const ReviewerCannotApprove = meta.story({ name: 'Reviewer: approval shown with reason', render: () => <Live as="reviewer" start={byStatus('awaiting_approval')} /> });
export const Decided = meta.story({ name: 'Finished request', render: () => <Live as="admin" start={byStatus('approved')} /> });
