/**
 * The query logic behind the request list: search, status filter, sorting
 * and paging. Pure functions, so the screens stay thin and the rules can be
 * tested without rendering anything. Role-based row visibility lives in
 * visibleRequests (domain.ts) and always runs before these.
 */
import type { RequestStatus, VisibleRequest } from './domain';

export interface RequestFilters {
  /** Free text matched against title, ID and requester, ignoring case and outer spaces. */
  query?: string;
  /** One status, or empty for all statuses. */
  status?: RequestStatus | '';
}

/** True when the request matches every filter that is set. */
export function matchesFilters(request: Pick<VisibleRequest, 'id' | 'title' | 'requester' | 'status'>, filters: RequestFilters): boolean {
  const q = (filters.query ?? '').trim().toLowerCase();
  if (filters.status && request.status !== filters.status) return false;
  if (!q) return true;
  return [request.title, request.id, request.requester].some((field) => field.toLowerCase().includes(q));
}

/** Keeps the rows that match the filters, in their original order. */
export function filterRequests<T extends Pick<VisibleRequest, 'id' | 'title' | 'requester' | 'status'>>(rows: T[], filters: RequestFilters): T[] {
  return rows.filter((row) => matchesFilters(row, filters));
}

/** True when any filter is set, so the table shows "no results" instead of "nothing yet". */
export function hasActiveFilters(filters: RequestFilters): boolean {
  return Boolean(filters.query || filters.status);
}

export type SortDirection = 'ascending' | 'descending';
export type SortValue = string | number;

/**
 * Compares two sort values: numbers numerically, anything else as text with
 * localeCompare. Ascending; flip the sign for descending.
 */
export function compareValues(a: SortValue, b: SortValue): number {
  return typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b));
}

/** Returns a sorted copy. Rows with equal values keep their original order. */
export function sortRows<T>(rows: readonly T[], sortValue: (row: T) => SortValue, direction: SortDirection): T[] {
  return [...rows].sort((a, b) => {
    const result = compareValues(sortValue(a), sortValue(b));
    return direction === 'ascending' ? result : -result;
  });
}

/** Number of pages for a list, never less than 1 so an empty table still has page 1. */
export function pageCountFor(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize));
}

/**
 * The rows on one page. A page past the end is clamped to the last page,
 * because filters can shrink the list under the current page.
 */
export function pageOf<T>(rows: readonly T[], page: number, pageSize: number): { rows: T[]; page: number; pageCount: number } {
  const pageCount = pageCountFor(rows.length, pageSize);
  const current = Math.min(Math.max(1, page), pageCount);
  return { rows: rows.slice((current - 1) * pageSize, current * pageSize), page: current, pageCount };
}
