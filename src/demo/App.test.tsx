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
    window.location.hash = '#/settings';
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

describe('Copy a rejected request', () => {
  beforeEach(() => sessionStorage.clear());

  it('starts a new draft with the rejected request’s details', async () => {
    sessionStorage.setItem('rrd-role', 'requester');
    window.location.hash = '#/requests/REQ-104';
    renderApp();
    await userEvent.click(screen.getByRole('button', { name: 'Copy into a new draft' }));
    expect(await screen.findByRole('heading', { name: 'New request from REQ-104' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /Report title/ })).toHaveValue('Product mix by season');
  });
});

describe('Settings', () => {
  beforeEach(() => sessionStorage.clear());

  it('holds the role switcher and theme toggle, not the header', () => {
    window.location.hash = '#/settings';
    renderApp();
    const header = screen.getByRole('banner');
    expect(header.querySelector('select')).toBeNull();
    expect(screen.getByRole('combobox', { name: 'View as' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Dark theme' })).toBeInTheDocument();
  });
});

describe('Remembered role', () => {
  beforeEach(() => {
    sessionStorage.clear();
    window.location.hash = '#/settings';
  });

  it('falls back to Requester when the saved role is not a real role', () => {
    sessionStorage.setItem('rrd-role', 'superuser');
    renderApp();
    expect(screen.getByLabelText('View as')).toHaveValue('requester');
  });
});
