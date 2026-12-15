import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../tokens/base.css';
import { prepareAnnouncer } from '../lib/announce';
import { ToastProvider } from '../components/Toast/Toast';
import { App } from './App';

prepareAnnouncer();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <App />
    </ToastProvider>
  </StrictMode>,
);
