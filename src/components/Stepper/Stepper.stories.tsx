import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { Button } from '../Button/Button';
import { TextField } from '../TextField/TextField';
import { Stepper } from './Stepper';

const steps = [
  { id: 'details', label: 'Details' },
  { id: 'format', label: 'Format' },
  { id: 'review', label: 'Check and submit' },
];

const meta = preview.meta({
  title: 'Components/Stepper',
  component: Stepper,
  args: { steps, currentIndex: 1, label: 'Request form steps' },
});

export const MiddleStep = meta.story({});
export const FirstStep = meta.story({ args: { currentIndex: 0 } });
export const AllDone = meta.story({ args: { currentIndex: 3 } });

function KeepsValues() {
  const [index, setIndex] = useState(0);
  const [values, setValues] = useState({ title: '', format: '' });
  return (
    <>
      <Stepper steps={steps} currentIndex={index} onStepSelect={setIndex} label="Request form steps" />
      {index === 0 && <TextField label="Report title" value={values.title} onChange={(e) => setValues({ ...values, title: e.target.value })} />}
      {index === 1 && <TextField label="Format notes" value={values.format} onChange={(e) => setValues({ ...values, format: e.target.value })} />}
      {index === 2 && <p>Title: {values.title || 'Not given'}. Format notes: {values.format || 'Not given'}.</p>}
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        {index > 0 && <Button onClick={() => setIndex(index - 1)}>Back</Button>}
        {index < 2 && <Button variant="primary" onClick={() => setIndex(index + 1)}>Continue</Button>}
      </div>
    </>
  );
}

export const KeepsValuesBetweenSteps = meta.story({ name: 'Keeps values between steps', render: () => <KeepsValues /> });
