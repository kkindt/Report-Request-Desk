import preview from '../../../.storybook/preview';
import { Select } from './Select';

const options = [
  { value: 'north', label: 'North branch' },
  { value: 'south', label: 'South branch' },
  { value: 'east', label: 'East branch' },
];

const meta = preview.meta({
  title: 'Components/Select',
  component: Select,
  args: { label: 'Branch', options, placeholder: 'Choose a branch' },
});

export const Default = meta.story({});
export const WithHint = meta.story({ args: { hint: 'The branch the report is about.' } });
export const WithError = meta.story({ args: { required: true, error: 'Choose the branch the report is for' } });
export const Disabled = meta.story({ args: { disabled: true } });
