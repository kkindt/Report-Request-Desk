import preview from '../../../.storybook/preview';
import { FormField } from './FormField';

const meta = preview.meta({
  title: 'Components/FormField',
  component: FormField,
  args: { label: 'Reference code', hint: 'Six letters or numbers.', children: (control) => <input {...control} className="ui-input" /> },
});

export const WithHint = meta.story({});
export const WithError = meta.story({ args: { error: 'Enter a reference code of six letters or numbers' } });
export const Required = meta.story({ args: { required: true } });
export const Optional = meta.story({ args: { optional: true, hint: undefined } });
