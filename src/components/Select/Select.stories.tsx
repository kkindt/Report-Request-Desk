import preview from '../../../.storybook/preview';
import { Select } from './Select';

const options = [
  { value: 'north', label: 'North Branch (sample)' },
  { value: 'south', label: 'South Branch (sample)' },
  { value: 'east', label: 'East Branch (sample)' },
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
