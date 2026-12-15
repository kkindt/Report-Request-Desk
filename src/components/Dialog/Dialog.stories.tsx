import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { Button } from '../Button/Button';
import { TextArea } from '../TextField/TextField';
import { Dialog } from './Dialog';

function ConfirmExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>Approve request</Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Approve request?"
        description="“Weekly volume by branch (sample 01)” will be marked approved."
        footer={
          <>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={() => setOpen(false)}>Approve request</Button>
          </>
        }
      />
    </>
  );
}

function FormExample() {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string>();
  return (
    <>
      <Button variant="danger" onClick={() => { setOpen(true); setReason(''); setError(undefined); }}>Reject request</Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Reject request?"
        description="The requester sees your reason."
        footer={
          <>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              variant="danger"
              onClick={() => (reason.trim() ? setOpen(false) : setError('Enter a reason for rejecting the request'))}
            >
              Reject request
            </Button>
          </>
        }
      >
        <TextArea label="Reason for rejecting" required value={reason} onChange={(e) => setReason(e.target.value)} error={error} rows={3} />
      </Dialog>
    </>
  );
}

const meta = preview.meta({
  title: 'Components/Dialog',
  component: Dialog,
  args: { open: false, onClose: () => {}, title: 'Approve request?' },
});

export const Confirm = meta.story({ render: () => <ConfirmExample /> });
export const WithForm = meta.story({ name: 'With a form', render: () => <FormExample /> });
