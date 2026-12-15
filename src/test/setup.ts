import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => cleanup());

/*
 * jsdom has <dialog> but not showModal() or close(). This stand-in keeps the
 * parts our tests rely on: the open attribute, the close and cancel events,
 * and Escape firing cancel. Real focus trapping is checked in a browser.
 */
const proto = typeof window === 'undefined' ? undefined : window.HTMLDialogElement?.prototype;
if (proto && typeof proto.showModal !== 'function') {
  proto.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
    const target =
      this.querySelector<HTMLElement>('[autofocus]') ??
      this.querySelector<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    target?.focus();
    this.addEventListener('keydown', escapeToCancel);
  };
  proto.show = proto.showModal;
  proto.close = function close(this: HTMLDialogElement, returnValue?: string) {
    if (!this.hasAttribute('open')) return;
    this.removeAttribute('open');
    if (returnValue !== undefined) this.returnValue = returnValue;
    this.removeEventListener('keydown', escapeToCancel);
    this.dispatchEvent(new Event('close'));
  };
}

function escapeToCancel(this: HTMLDialogElement, event: KeyboardEvent) {
  if (event.key !== 'Escape') return;
  const cancel = new Event('cancel', { cancelable: true });
  this.dispatchEvent(cancel);
  if (!cancel.defaultPrevented) this.close();
}
