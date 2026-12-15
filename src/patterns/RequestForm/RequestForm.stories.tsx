import { fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { RequestForm } from './RequestForm';

const meta = preview.meta({
  title: 'Patterns/Form with error summary',
  component: RequestForm,
  args: { onSubmit: fn(), onSaveDraft: fn(), onCancel: fn() },
});

export const NewRequest = meta.story({});
export const Prefilled = meta.story({
  name: 'Editing a draft',
  args: {
    title: 'Edit REQ-101',
    initialValues: {
      title: 'Weekly volume by branch (sample 01)',
      description: 'Invented request for the demo with placeholder figures.',
      branch: 'north',
      format: 'table',
      sections: ['totals'],
      neededBy: 'two-weeks',
    },
  },
});
