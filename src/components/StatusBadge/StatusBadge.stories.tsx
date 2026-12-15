import preview from '../../../.storybook/preview';
import { StatusBadge } from './StatusBadge';

const meta = preview.meta({
  title: 'Components/StatusBadge',
  component: StatusBadge,
  args: { children: 'In review', tone: 'info' },
  argTypes: { tone: { control: 'inline-radio', options: ['neutral', 'info', 'warning', 'success', 'danger'] } },
});

export const Default = meta.story({});

export const RequestStatuses = meta.story({
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
      <StatusBadge tone="neutral" icon="draft">Draft</StatusBadge>
      <StatusBadge tone="info" icon="info">In review</StatusBadge>
      <StatusBadge tone="warning" icon="clock">Awaiting approval</StatusBadge>
      <StatusBadge tone="success" icon="success">Approved</StatusBadge>
      <StatusBadge tone="danger" icon="error">Rejected</StatusBadge>
    </div>
  ),
});
