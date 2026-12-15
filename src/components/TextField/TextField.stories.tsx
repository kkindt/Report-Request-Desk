import preview from '../../../.storybook/preview';
import { TextArea, TextField } from './TextField';

const meta = preview.meta({
  title: 'Components/TextField',
  component: TextField,
  args: { label: 'Report title', hint: 'A short name people will recognise.' },
});

export const Default = meta.story({});
export const Required = meta.story({ args: { required: true } });
export const Optional = meta.story({ args: { optional: true } });
export const WithError = meta.story({ args: { required: true, error: 'Enter a title for the report', defaultValue: '' } });
export const Disabled = meta.story({ args: { disabled: true, defaultValue: 'Weekly volume by branch' } });

export const MultilineTextArea = meta.story({
  name: 'TextArea',
  render: () => (
    <>
      <TextArea label="What should the report show?" hint="At least 20 characters." required />
      <TextArea label="What should the report show?" required error="Describe what the report should show" />
    </>
  ),
});
