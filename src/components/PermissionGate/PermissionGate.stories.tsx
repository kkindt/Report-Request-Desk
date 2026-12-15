import preview from '../../../.storybook/preview';
import { allow, explain, hide } from '../../lib/permissions';
import { Button } from '../Button/Button';
import { PermissionGate } from './PermissionGate';

const meta = preview.meta({
  title: 'Components/PermissionGate',
  component: PermissionGate,
  args: { decision: allow(), children: <Button variant="primary">Approve request</Button> },
});

export const Allowed = meta.story({});
export const ExplainMode = meta.story({
  name: 'Explain: shown with reason',
  args: { decision: explain('Only an Admin can approve or reject. Send the request for approval when it is ready.') },
});
export const HideMode = meta.story({
  name: 'Hide: removed',
  args: { decision: hide() },
  render: (args) => (
    <div>
      <p>The button below is removed for this role, so there is nothing to see or tab to.</p>
      <PermissionGate {...args} />
    </div>
  ),
});
export const HideWithFallback = meta.story({
  args: { decision: hide(), fallback: <p>Internal notes are visible to Reviewers and Admins.</p>, children: <p>Estimate: 6 hours</p> },
});
