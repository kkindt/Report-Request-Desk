import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { CheckboxGroup } from './CheckboxGroup';

function Harness({ error }: { error?: string }) {
  const [value, setValue] = useState<string[]>([]);
  return (
    <CheckboxGroup
      id="sections"
      legend="Sections"
      hint="Choose all that apply."
      error={error}
      options={[{ value: 'a', label: 'Totals' }, { value: 'b', label: 'Trend' }]}
      value={value}
      onChange={setValue}
    />
  );
}

describe('CheckboxGroup', () => {
  it('is a fieldset named by its legend and described by hint and error', () => {
    render(<Harness error="Choose at least one section" />);
    const group = screen.getByRole('group', { name: 'Sections' });
    expect(group.tagName).toBe('FIELDSET');
    expect(group).toHaveAccessibleDescription('Choose all that apply. Error: Choose at least one section');
    expect(screen.getByRole('checkbox', { name: 'Totals' })).toHaveAttribute('id', 'sections');
  });

  it('toggles with Space and keeps one tab stop per box', async () => {
    render(<Harness />);
    await userEvent.tab();
    expect(screen.getByRole('checkbox', { name: 'Totals' })).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(screen.getByRole('checkbox', { name: 'Totals' })).toBeChecked();
    await userEvent.tab();
    expect(screen.getByRole('checkbox', { name: 'Trend' })).toHaveFocus();
  });
});
