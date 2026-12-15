import { ChevronIcon } from '../../lib/icons';
import './Pagination.css';

export interface PaginationProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  /** Names the navigation landmark, such as "Requests pages". */
  label?: string;
}

/** Page numbers to show, with null for a gap. Always shows first, last, and the current page's neighbours. */
export function pageItems(page: number, pageCount: number): Array<number | null> {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const pages = new Set([1, pageCount, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= pageCount).sort((a, b) => a - b);
  const items: Array<number | null> = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) items.push(null);
    items.push(p);
  });
  return items;
}

/** A labelled nav of buttons. The current page carries aria-current="page". */
export function Pagination({ page, pageCount, onPageChange, label = 'Pagination' }: PaginationProps) {
  if (pageCount <= 1) return null;
  return (
    <nav className="ui-pagination" aria-label={label}>
      <ul className="ui-pagination__list">
        <li>
          <button
            type="button"
            className="ui-pagination__button"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
          >
            <ChevronIcon direction="left" size={16} />
            Previous{' '}<span className="visually-hidden">page</span>
          </button>
        </li>
        {pageItems(page, pageCount).map((item, index) =>
          item === null ? (
            <li key={`gap-${index}`} className="ui-pagination__gap" aria-hidden="true">…</li>
          ) : (
            <li key={item}>
              <button
                type="button"
                className="ui-pagination__button ui-pagination__page"
                aria-current={item === page ? 'page' : undefined}
                onClick={() => onPageChange(item)}
              >
                <span className="visually-hidden">Page</span>{' '}
                {item}
              </button>
            </li>
          ),
        )}
        <li>
          <button
            type="button"
            className="ui-pagination__button"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= pageCount}
          >
            Next{' '}<span className="visually-hidden">page</span>
            <ChevronIcon direction="right" size={16} />
          </button>
        </li>
      </ul>
    </nav>
  );
}
