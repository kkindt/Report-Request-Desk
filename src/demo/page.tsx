import type { ReactNode } from 'react';
import { EmptyState } from '../components/EmptyState/EmptyState';
import { href } from './router';

/**
 * Every screen's h1 has this id, so the app can move focus to it after a
 * route or role change and a screen reader starts reading at the new page.
 */
export const pageTitleId = 'page-title';

export function focusPageTitle(): void {
  document.getElementById(pageTitleId)?.focus();
}

/** The screen's h1. Focusable from script only (tabIndex -1), never in the tab order. */
export function PageTitle({ children }: { children: ReactNode }) {
  return (
    <h1 id={pageTitleId} tabIndex={-1}>
      {children}
    </h1>
  );
}

export function BackLink() {
  return (
    <p className="back-link">
      <a href={href({ name: 'list' })}>Back to requests</a>
    </p>
  );
}

interface NoAccessPageProps {
  /** The page's h1, such as "Request not available". */
  title: string;
  /** The empty state's heading, saying what the role can't do. */
  heading: string;
  children: ReactNode;
}

/** A whole page for a role that can't open what it asked for. */
export function NoAccessPage({ title, heading, children }: NoAccessPageProps) {
  return (
    <>
      <BackLink />
      <PageTitle>{title}</PageTitle>
      <div className="panel">
        <EmptyState kind="no-permission" title={heading} headingLevel={2}>
          {children}
        </EmptyState>
      </div>
    </>
  );
}
