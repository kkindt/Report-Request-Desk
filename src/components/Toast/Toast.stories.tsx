import preview from '../../../.storybook/preview';
import { Button } from '../Button/Button';
import { ToastProvider, ToastRegion, useToast } from './Toast';

function Triggers() {
  const toast = useToast();
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
      <Button variant="primary" onClick={() => toast.show('Request submitted')}>Submit request</Button>
      <Button onClick={() => toast.show('Draft saved', { tone: 'info' })}>Save as draft</Button>
      <Button variant="danger" onClick={() => toast.show('The request couldn’t be saved. Try again.', { tone: 'error' })}>
        Show an error toast
      </Button>
    </div>
  );
}

const meta = preview.meta({
  title: 'Components/Toast',
  component: ToastProvider,
  args: { children: null },
});

export const Interactive = meta.story({
  render: () => (
    <ToastProvider>
      <p>Success and info toasts leave after six seconds, and wait while the pointer or focus is on them. Error toasts stay until dismissed.</p>
      <Triggers />
    </ToastProvider>
  ),
});

export const Static = meta.story({
  name: 'Static (all tones)',
  render: () => (
    <ToastRegion
      duration={60_000}
      onDismiss={() => {}}
      toasts={[
        { id: 1, tone: 'success', message: 'Request submitted' },
        { id: 2, tone: 'info', message: 'Draft saved' },
        { id: 3, tone: 'warning', message: 'You are offline. Changes will be kept on this device.' },
        { id: 4, tone: 'error', message: 'The request couldn’t be saved. Try again.' },
      ]}
    />
  ),
  parameters: { layout: 'fullscreen' },
});
