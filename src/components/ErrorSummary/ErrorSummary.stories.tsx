import preview from '../../../.storybook/preview';
import { TextField } from '../TextField/TextField';
import { ErrorSummary } from './ErrorSummary';

const meta = preview.meta({
  title: 'Components/ErrorSummary',
  component: ErrorSummary,
  args: {
    focusOnMount: false,
    errors: [
      { fieldId: 'es-title', message: 'Enter a title for the report' },
      { fieldId: 'es-description', message: 'Add more detail to the description: at least 20 characters' },
    ],
  },
});

export const Default = meta.story({});

export const LinkedToFields = meta.story({
  name: 'Linked to fields',
  render: (args) => (
    <>
      <ErrorSummary {...args} />
      <TextField id="es-title" label="Report title" required error="Enter a title for the report" />
      <TextField id="es-description" label="Description" required error="Add more detail to the description: at least 20 characters" defaultValue="Too short" />
    </>
  ),
});

export const SingleError = meta.story({ args: { errors: [{ fieldId: 'es-title', message: 'Enter a title for the report' }] } });
