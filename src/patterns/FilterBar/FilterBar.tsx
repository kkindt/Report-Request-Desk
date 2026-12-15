import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Button } from '../../components/Button/Button';
import './FilterBar.css';

export interface FilterBarProps {
  /** Names the search landmark, such as "Filter requests". */
  label: string;
  /** The filter controls: TextField, Select, and so on. */
  children: ReactNode;
  resultCount: number;
  totalCount: number;
  /** Plural noun for the count, such as "requests". */
  noun: string;
  onClear?: () => void;
  /** True when any filter is set. Shows the clear button. */
  active?: boolean;
  /** How long typing must pause before the count is announced. */
  announceDelay?: number;
}

export function resultText(resultCount: number, totalCount: number, noun: string): string {
  if (resultCount === totalCount) return `Showing all ${totalCount} ${noun}`;
  return `Showing ${resultCount} of ${totalCount} ${noun}`;
}

/**
 * Filters that apply as you type, with a results count. The visible count
 * updates at once; the spoken copy in a polite live region waits for a
 * pause, so a screen reader is not interrupted on every key press.
 */
export function FilterBar({ label, children, resultCount, totalCount, noun, onClear, active, announceDelay = 500 }: FilterBarProps) {
  const text = resultText(resultCount, totalCount, noun);
  const [spoken, setSpoken] = useState(text);

  useEffect(() => {
    const timer = window.setTimeout(() => setSpoken(text), announceDelay);
    return () => window.clearTimeout(timer);
  }, [text, announceDelay]);

  function handleSubmit(event: FormEvent) {
    // Filters apply as you type; Enter should not reload the page.
    event.preventDefault();
  }

  return (
    <div className="ui-filter-bar">
      {/* role="search" on the form, not the newer <search> element, for wider screen reader support. */}
      {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role */}
      <form role="search" aria-label={label} className="ui-filter-bar__form" onSubmit={handleSubmit} noValidate>
        <div className="ui-filter-bar__controls">{children}</div>
        {active && onClear && (
          <Button variant="quiet" onClick={onClear} className="ui-filter-bar__clear">
            Clear filters
          </Button>
        )}
      </form>
      <p className="ui-filter-bar__count" aria-hidden="true">{text}</p>
      {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role */}
      <p className="visually-hidden" role="status">{spoken}</p>
    </div>
  );
}
