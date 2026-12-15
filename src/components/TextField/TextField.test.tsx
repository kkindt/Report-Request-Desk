import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TextArea, TextField } from './TextField';

describe('TextField and TextArea', () => {
  it('renders a labelled input that accepts typing', async () => {
    render(<TextField label="Report title" hint="A short name." />);
    const input = screen.getByRole('textbox', { name: 'Report title' });
    expect(input).toHaveAccessibleDescription('A short name.');
    await userEvent.type(input, 'Weekly volume');
    expect(input).toHaveValue('Weekly volume');
  });

  it('marks an invalid textarea and links its error', () => {
    render(<TextArea label="Description" error="Describe what the report should show" />);
    const textarea = screen.getByRole('textbox', { name: 'Description' });
    expect(textarea.tagName).toBe('TEXTAREA');
    expect(textarea).toBeInvalid();
    expect(textarea).toHaveAccessibleDescription('Error: Describe what the report should show');
  });
});
