import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { RadioGroup, type RadioGroupProps } from './RadioGroup';

const options = [
  { value: 'table', label: 'Table' },
  { value: 'chart', label: 'Chart with a table alternative' },
  { value: 'both', label: 'Table and chart' },
];

function Stateful(props: RadioGroupProps) {
  const [value, setValue] = useState(props.value);
  return <RadioGroup {...props} value={value} onChange={setValue} />;
}

const meta = preview.meta({
  title: 'Components/RadioGroup',
  component: RadioGroup,
  args: { legend: 'Report format', options, value: undefined, onChange: () => {} },
  render: (args) => <Stateful {...args} />,
});

export const Default = meta.story({});
export const Selected = meta.story({ args: { value: 'chart' } });
export const WithError = meta.story({ args: { required: true, error: 'Choose a report format' } });
export const Inline = meta.story({ args: { inline: true, hint: 'You can change this later.' } });
