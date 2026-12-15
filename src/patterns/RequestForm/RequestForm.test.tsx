import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RequestForm } from './RequestForm';

describe('RequestForm', () => {
  it('on a failed step, focuses the error summary, which links to each field', async () => {
    render(<RequestForm onSubmit={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    const summary = screen.getByRole('region', { name: 'There is a problem' });
    expect(summary).toHaveFocus();
    expect(screen.getAllByRole('link')).toHaveLength(3);
    await userEvent.click(screen.getByRole('link', { name: 'Enter a title for the report' }));
    expect(screen.getByRole('textbox', { name: /Report title/ })).toHaveFocus();
    expect(screen.getByRole('textbox', { name: /Report title/ })).toBeInvalid();
  });

  it('keeps entered values after a failed submit and between steps (WCAG 3.3.7)', async () => {
    const onSubmit = vi.fn();
    render(<RequestForm onSubmit={onSubmit} />);
    await userEvent.type(screen.getByRole('textbox', { name: /Report title/ }), 'Weekly volume');
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    // Failed: description and branch missing. The title is still there.
    expect(screen.getByRole('textbox', { name: /Report title/ })).toHaveValue('Weekly volume');

    await userEvent.type(screen.getByRole('textbox', { name: /What should the report show/ }), 'Totals for each sample branch by week.');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: /Branch/ }), 'north');
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Format' })).toHaveFocus();

    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('textbox', { name: /Report title/ })).toHaveValue('Weekly volume');
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));

    await userEvent.click(screen.getByRole('radio', { name: 'Table' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Totals by period' }));
    await userEvent.selectOptions(screen.getByRole('combobox', { name: /Needed by/ }), 'this-month');
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));

    expect(screen.getByText('Weekly volume')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Submit request' }));
    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Weekly volume',
      description: 'Totals for each sample branch by week.',
      branch: 'north',
      format: 'table',
      sections: ['totals'],
      neededBy: 'this-month',
    });
  });
});
