import { fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { Button } from '../Button/Button';
import { Alert } from './Alert';

const meta = preview.meta({
  title: 'Components/Alert',
  component: Alert,
  args: { tone: 'info', title: 'Requests are checked within two working days', children: 'A Reviewer looks at each request before it goes to an Admin.' },
  argTypes: { tone: { control: 'inline-radio', options: ['info', 'success', 'warning', 'error'] } },
});

export const Info = meta.story({});
export const Success = meta.story({ args: { tone: 'success', title: 'Request approved', children: 'The requester has been told.' } });
export const Warning = meta.story({ args: { tone: 'warning', title: 'This request is waiting on you', children: 'Send it for approval or return it to the requester.' } });
export const Error = meta.story({
  args: {
    tone: 'error',
    title: 'The requests didn’t load',
    children: 'Check your connection, then try again.',
    action: <Button>Try again</Button>,
  },
});
export const Dismissible = meta.story({ args: { onDismiss: fn() } });
export const AllTones = meta.story({
  render: () => (
    <>
      <Alert tone="info" title="Information">Neutral context about the page.</Alert>
      <Alert tone="success" title="Success">Something finished.</Alert>
      <Alert tone="warning" title="Warning">Something needs attention soon.</Alert>
      <Alert tone="error" title="Error">Something failed and needs action.</Alert>
    </>
  ),
});
