import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ToastProvider } from '../components/Toast/Toast';
import { App } from './App';

function renderApp() {
  return render(
    <ToastProvider>
      <App />
    </ToastProvider>,
  );
}

describe('Live mode', () => {
  beforeEach(() => {
    sessionStorage.clear();
    window.location.hash = '#/help';
  });

  it('locks the role and hides demo aids, and can be turned off again', async () => {
    sessionStorage.setItem('rrd-role', 'reviewer');
    renderApp();
    expect(screen.getByRole('combobox', { name: 'View as' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Live mode' }));
    expect(screen.getByRole('button', { name: 'Live mode' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('combobox', { name: 'View as' })).not.toBeInTheDocument();
    expect(screen.queryByText(/Demo only/)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Storybook/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reset demo data' })).not.toBeInTheDocument();
    expect(screen.getByText(/Signed in as/)).toHaveTextContent('Reviewer');
    expect(sessionStorage.getItem('rrd-mode')).toBe('live');

    await userEvent.click(screen.getByRole('button', { name: 'Live mode' }));
    expect(screen.getByRole('combobox', { name: 'View as' })).toBeInTheDocument();
  });
});
