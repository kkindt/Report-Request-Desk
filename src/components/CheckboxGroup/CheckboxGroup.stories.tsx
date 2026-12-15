import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { CheckboxGroup, type CheckboxGroupProps } from './CheckboxGroup';

const options = [
  { value: 'totals', label: 'Totals by period' },
  { value: 'trend', label: 'Trend over time', hint: 'Adds a chart with a table alternative.' },
  { value: 'notes', label: 'Written notes' },
];

function Stateful(props: Omit<CheckboxGroupProps, 'value' | 'onChange'> & { initial?: string[] }) {
  const [value, setValue] = useState(props.initial ?? []);
  return <CheckboxGroup {...props} value={value} onChange={setValue} />;
}

const meta = preview.meta({
  title: 'Components/CheckboxGroup',
  component: CheckboxGroup,
  args: { legend: 'Sections to include', options, value: [], onChange: () => {} },
  render: (args) => <Stateful {...args} initial={args.value} />,
});

export const Default = meta.story({ args: { hint: 'Choose all that apply.' } });
export const Preselected = meta.story({ args: { value: ['totals'] } });
export const WithError = meta.story({ args: { required: true, error: 'Choose at least one section to include' } });
export const Inline = meta.story({ args: { inline: true } });
