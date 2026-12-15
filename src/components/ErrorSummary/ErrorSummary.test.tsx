import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorSummary } from './ErrorSummary';

describe('ErrorSummary', () => {
  const errors = [
    { fieldId: 'title', message: 'Enter a title for the report' },
    { fieldId: 'branch', message: 'Choose the branch the report is for' },
  ];

  it('takes focus when it appears and is named by its heading', () => {
    render(<ErrorSummary errors={errors} />);
    const summary = screen.getByRole('region', { name: 'There is a problem' });
    expect(summary).toHaveFocus();
    expect(screen.getByText('2 fields need a fix.')).toBeInTheDocument();
  });

  it('links each error to its field and moves focus there', async () => {
    render(
      <>
        <ErrorSummary errors={errors} />
        <label htmlFor="title">Title</label>
        <input id="title" />
        <label htmlFor="branch">Branch</label>
        <select id="branch"><option value="">Choose</option></select>
      </>,
    );
    await userEvent.click(screen.getByRole('link', { name: 'Choose the branch the report is for' }));
    expect(screen.getByRole('combobox', { name: 'Branch' })).toHaveFocus();
  });

  it('renders nothing without errors', () => {
    const { container } = render(<ErrorSummary errors={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
