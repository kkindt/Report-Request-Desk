import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Select } from './Select';

describe('Select', () => {
  it('keeps the native select with its label and options', async () => {
    render(
      <Select label="Branch" placeholder="Choose a branch" options={[{ value: 'n', label: 'North' }, { value: 's', label: 'South' }]} />,
    );
    const select = screen.getByRole('combobox', { name: 'Branch' });
    expect(select.tagName).toBe('SELECT');
    expect(screen.getAllByRole('option')).toHaveLength(3);
    await userEvent.selectOptions(select, 's');
    expect(select).toHaveValue('s');
  });
});
