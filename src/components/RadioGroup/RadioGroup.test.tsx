import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { RadioGroup } from './RadioGroup';

function Harness() {
  const [value, setValue] = useState<string>();
  return (
    <RadioGroup
      id="format"
      legend="Report format"
      options={[{ value: 'table', label: 'Table' }, { value: 'chart', label: 'Chart' }, { value: 'both', label: 'Both' }]}
      value={value}
      onChange={setValue}
    />
  );
}

describe('RadioGroup', () => {
  it('uses native radios that share one name inside a named fieldset', () => {
    render(<Harness />);
    expect(screen.getByRole('group', { name: 'Report format' })).toBeInTheDocument();
    const radios = screen.getAllByRole('radio');
    expect(new Set(radios.map((r) => r.getAttribute('name'))).size).toBe(1);
  });

  it('selects with a click and with arrow keys', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('radio', { name: 'Table' }));
    expect(screen.getByRole('radio', { name: 'Table' })).toBeChecked();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: 'Chart' })).toBeChecked();
  });
});
