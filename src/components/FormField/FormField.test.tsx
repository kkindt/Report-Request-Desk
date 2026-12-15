import { render, screen } from '@testing-library/react';
import { FormField } from './FormField';

describe('FormField', () => {
  it('ties label, hint and error to the control', () => {
    render(
      <FormField label="Reference code" hint="Six letters or numbers." error="Enter a reference code" required id="ref">
        {(control) => <input {...control} />}
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Reference code (required)' });
    expect(input).toHaveAttribute('id', 'ref');
    expect(input).toBeInvalid();
    expect(input).toBeRequired();
    expect(input).toHaveAccessibleDescription('Six letters or numbers. Error: Enter a reference code');
  });

  it('leaves aria-invalid and aria-describedby off when there is nothing to describe', () => {
    render(<FormField label="Name" optional>{(control) => <input {...control} />}</FormField>);
    const input = screen.getByRole('textbox', { name: 'Name (optional)' });
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input).not.toHaveAttribute('aria-describedby');
  });
});
