import { fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { Button } from './Button';

const meta = preview.meta({
  title: 'Components/Button',
  component: Button,
  args: { children: 'Submit request', onClick: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'danger', 'quiet'] },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
  },
});

export const Primary = meta.story({ args: { variant: 'primary' } });
export const Secondary = meta.story({ args: { variant: 'secondary', children: 'Save as draft' } });
export const Danger = meta.story({ args: { variant: 'danger', children: 'Reject request' } });
export const Quiet = meta.story({ args: { variant: 'quiet', children: 'Cancel' } });
export const Small = meta.story({ args: { size: 'sm', children: 'Change' } });
export const Loading = meta.story({ args: { variant: 'primary', loading: true, children: 'Submitting' } });

export const UnavailableWithReason = meta.story({
  name: 'Unavailable, with reason',
  args: {
    variant: 'primary',
    children: 'Approve request',
    disabledReason: 'Only an Admin can approve or reject. Send the request for approval when it is ready.',
  },
});

export const AllVariants = meta.story({
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'flex-start' }}>
      <Button variant="primary">Submit request</Button>
      <Button>Save as draft</Button>
      <Button variant="danger">Reject request</Button>
      <Button variant="quiet">Cancel</Button>
      <Button variant="primary" loading>Submitting</Button>
    </div>
  ),
});
