import { visibleRequests, type Actor, type ReportRequest, type RequestStatus } from './domain';
import {
  compareValues,
  filterRequests,
  hasActiveFilters,
  matchesFilters,
  pageCountFor,
  pageOf,
  sortRows,
} from './query';
import { sampleRequests } from './sampleRequests';

/*
 * Small hand-made fixtures, so these tests keep passing when the sample data
 * is replaced with Kristopher's synthetic data outline.
 */
function request(id: string, overrides: Partial<ReportRequest> = {}): ReportRequest {
  return {
    id,
    title: `Report ${id}`,
    description: 'Fixture.',
    requester: 'Avery Example (demo)',
    branch: 'north',
    format: 'table',
    sections: ['totals'],
    neededBy: 'no-rush',
    status: 'draft',
    updatedOn: '2026-11-01',
    estimatedHours: 4,
    internalNote: 'Fixture note.',
    history: [],
    ...overrides,
  };
}

const rows: ReportRequest[] = [
  request('REQ-101', { title: 'Weekly volume by branch', requester: 'Avery Example (demo)', status: 'draft', updatedOn: '2026-11-03', estimatedHours: 9 }),
  request('REQ-102', { title: 'Monthly returns summary', requester: 'Jordan Test (demo)', status: 'in_review', updatedOn: '2026-11-01', estimatedHours: 2 }),
  request('REQ-103', { title: 'Route delivery times', requester: 'Sam Placeholder (demo)', status: 'approved', updatedOn: '2026-11-05', estimatedHours: 10 }),
  request('REQ-110', { title: 'Late delivery reasons', requester: 'Avery Example (demo)', status: 'approved', updatedOn: '2026-11-02', estimatedHours: 4 }),
  request('REQ-111', { title: 'Branch comparison', requester: 'Jordan Test (demo)', status: 'rejected', updatedOn: '2026-11-04', estimatedHours: 4 }),
  request('REQ-112', { title: 'Open orders by age', requester: 'Sam Placeholder (demo)', status: 'awaiting_approval', updatedOn: '2026-11-06', estimatedHours: 6 }),
];
const ids = (list: { id: string }[]) => list.map((r) => r.id);

describe('matchesFilters', () => {
  const row = rows[1];

  it('matches everything when no filter is set', () => {
    expect(matchesFilters(row, {})).toBe(true);
    expect(matchesFilters(row, { query: '', status: '' })).toBe(true);
  });

  it('searches the title, the ID and the requester', () => {
    expect(matchesFilters(row, { query: 'returns' })).toBe(true);
    expect(matchesFilters(row, { query: 'REQ-102' })).toBe(true);
    expect(matchesFilters(row, { query: 'jordan' })).toBe(true);
  });

  it('ignores case and spaces around the search', () => {
    expect(matchesFilters(row, { query: '  MONTHLY Returns  ' })).toBe(true);
    expect(matchesFilters(row, { query: 'req-102' })).toBe(true);
  });

  it('treats a search of only spaces as no search', () => {
    expect(matchesFilters(row, { query: '   ' })).toBe(true);
  });

  it('matches part of a word', () => {
    expect(matchesFilters(row, { query: 'summ' })).toBe(true);
  });

  it('does not search fields outside title, ID and requester', () => {
    expect(matchesFilters(row, { query: 'Fixture' })).toBe(false); // description
    expect(matchesFilters(row, { query: 'north' })).toBe(false); // branch
    expect(matchesFilters(row, { query: 'in_review' })).toBe(false); // status
  });

  it('needs the search text in one field, not split across fields', () => {
    expect(matchesFilters(row, { query: 'summary jordan' })).toBe(false);
  });

  it('filters by exact status', () => {
    expect(matchesFilters(row, { status: 'in_review' })).toBe(true);
    expect(matchesFilters(row, { status: 'awaiting_approval' })).toBe(false);
  });

  it('needs both the search and the status to match', () => {
    expect(matchesFilters(row, { query: 'returns', status: 'in_review' })).toBe(true);
    expect(matchesFilters(row, { query: 'returns', status: 'draft' })).toBe(false);
    expect(matchesFilters(row, { query: 'nothing like this', status: 'in_review' })).toBe(false);
  });
});

describe('filterRequests', () => {
  it('returns every row, in order, when no filter is set', () => {
    expect(ids(filterRequests(rows, {}))).toEqual(ids(rows));
  });

  it('keeps matching rows in their original order', () => {
    expect(ids(filterRequests(rows, { query: 'delivery' }))).toEqual(['REQ-103', 'REQ-110']);
    expect(ids(filterRequests(rows, { status: 'approved' }))).toEqual(['REQ-103', 'REQ-110']);
  });

  it('finds every request by one requester', () => {
    expect(ids(filterRequests(rows, { query: 'avery' }))).toEqual(['REQ-101', 'REQ-110']);
  });

  it('matches IDs by substring, so "REQ-11" finds 110 to 112', () => {
    expect(ids(filterRequests(rows, { query: 'REQ-11' }))).toEqual(['REQ-110', 'REQ-111', 'REQ-112']);
  });

  it('returns an empty list when nothing matches', () => {
    expect(filterRequests(rows, { query: 'zzz' })).toEqual([]);
    expect(filterRequests([], { query: 'anything' })).toEqual([]);
  });

  it('does not change the list it was given', () => {
    const copy = [...rows];
    filterRequests(rows, { status: 'draft' });
    expect(rows).toEqual(copy);
  });
});

describe('hasActiveFilters', () => {
  it('is false with no filters and true with either one', () => {
    expect(hasActiveFilters({})).toBe(false);
    expect(hasActiveFilters({ query: '', status: '' })).toBe(false);
    expect(hasActiveFilters({ query: 'x' })).toBe(true);
    expect(hasActiveFilters({ status: 'approved' })).toBe(true);
  });

  it('counts a search of only spaces as active, matching what the field shows', () => {
    // The field still holds text, so "Clear filters" stays available to empty it.
    expect(hasActiveFilters({ query: '  ' })).toBe(true);
  });
});

describe('compareValues', () => {
  it('compares numbers by value, not as text', () => {
    expect(compareValues(2, 10)).toBeLessThan(0);
    expect(compareValues(10, 2)).toBeGreaterThan(0);
    expect(compareValues(4, 4)).toBe(0);
  });

  it('compares text alphabetically', () => {
    expect(compareValues('Approved', 'Draft')).toBeLessThan(0);
    expect(compareValues('b', 'a')).toBeGreaterThan(0);
  });

  it('orders ISO dates by time', () => {
    expect(compareValues('2026-11-09', '2026-11-10')).toBeLessThan(0);
    expect(compareValues('2026-12-01', '2026-11-30')).toBeGreaterThan(0);
  });

  it('compares a number and text as text', () => {
    expect(compareValues(10, '9')).toBeLessThan(0);
  });
});

describe('sortRows', () => {
  it('sorts text ascending and descending', () => {
    expect(ids(sortRows(rows, (r) => r.title, 'ascending'))).toEqual(['REQ-111', 'REQ-110', 'REQ-102', 'REQ-112', 'REQ-103', 'REQ-101']);
    expect(ids(sortRows(rows, (r) => r.title, 'descending'))).toEqual(['REQ-101', 'REQ-103', 'REQ-112', 'REQ-102', 'REQ-110', 'REQ-111']);
  });

  it('sorts dates newest first when descending, which is the table default', () => {
    expect(ids(sortRows(rows, (r) => r.updatedOn, 'descending'))).toEqual(['REQ-112', 'REQ-103', 'REQ-111', 'REQ-101', 'REQ-110', 'REQ-102']);
  });

  it('sorts numbers numerically, so 10 comes after 9', () => {
    expect(sortRows(rows, (r) => r.estimatedHours, 'ascending').map((r) => r.estimatedHours)).toEqual([2, 4, 4, 6, 9, 10]);
  });

  it('keeps the original order for equal values in both directions', () => {
    expect(ids(sortRows(rows, (r) => r.estimatedHours, 'ascending')).slice(1, 3)).toEqual(['REQ-110', 'REQ-111']);
    expect(ids(sortRows(rows, (r) => r.estimatedHours, 'descending')).slice(3, 5)).toEqual(['REQ-110', 'REQ-111']);
  });

  it('returns a new array and leaves the input alone', () => {
    const before = ids(rows);
    const sorted = sortRows(rows, (r) => r.title, 'ascending');
    expect(sorted).not.toBe(rows);
    expect(ids(rows)).toEqual(before);
  });

  it('handles an empty list', () => {
    expect(sortRows([], () => 0, 'ascending')).toEqual([]);
  });
});

describe('pageCountFor', () => {
  it('rounds up, and never drops below one page', () => {
    expect(pageCountFor(0, 8)).toBe(1);
    expect(pageCountFor(1, 8)).toBe(1);
    expect(pageCountFor(8, 8)).toBe(1);
    expect(pageCountFor(9, 8)).toBe(2);
    expect(pageCountFor(20, 8)).toBe(3);
  });
});

describe('pageOf', () => {
  const twenty = Array.from({ length: 20 }, (_, i) => i + 1);

  it('returns the rows for the page asked for', () => {
    expect(pageOf(twenty, 1, 8)).toEqual({ rows: [1, 2, 3, 4, 5, 6, 7, 8], page: 1, pageCount: 3 });
    expect(pageOf(twenty, 2, 8).rows).toEqual([9, 10, 11, 12, 13, 14, 15, 16]);
  });

  it('returns a short last page', () => {
    expect(pageOf(twenty, 3, 8).rows).toEqual([17, 18, 19, 20]);
  });

  it('clamps a page past the end to the last page, as when a filter shrinks the list', () => {
    expect(pageOf(twenty.slice(0, 5), 3, 8)).toEqual({ rows: [1, 2, 3, 4, 5], page: 1, pageCount: 1 });
    expect(pageOf(twenty, 99, 8).page).toBe(3);
  });

  it('clamps a page below one to the first page', () => {
    expect(pageOf(twenty, 0, 8).page).toBe(1);
    expect(pageOf(twenty, -2, 8).rows).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('gives an empty first page for an empty list', () => {
    expect(pageOf([], 1, 8)).toEqual({ rows: [], page: 1, pageCount: 1 });
  });

  it('covers every row exactly once across all pages', () => {
    const { pageCount } = pageOf(twenty, 1, 7);
    const all = Array.from({ length: pageCount }, (_, p) => pageOf(twenty, p + 1, 7).rows).flat();
    expect(all).toEqual(twenty);
  });
});

describe('role visibility before filtering', () => {
  const actors: Record<string, Actor> = {
    viewer: { role: 'viewer', name: 'Vic Viewer (demo)' },
    requester: { role: 'requester', name: 'Avery Example (demo)' },
    reviewer: { role: 'reviewer', name: 'Riley Sample (demo)' },
    admin: { role: 'admin', name: 'Morgan Placeholder (demo)' },
  };

  it('gives each role exactly the rows its rule allows', () => {
    expect(ids(visibleRequests(actors.viewer, rows))).toEqual(['REQ-103', 'REQ-110']);
    expect(ids(visibleRequests(actors.requester, rows))).toEqual(['REQ-101', 'REQ-110']);
    expect(ids(visibleRequests(actors.reviewer, rows))).toEqual(['REQ-102', 'REQ-103', 'REQ-110', 'REQ-111', 'REQ-112']);
    expect(ids(visibleRequests(actors.admin, rows))).toEqual(ids(rows));
  });

  it('shows a requester none of their rows when their name matches no request', () => {
    expect(visibleRequests({ role: 'requester', name: 'Nobody (demo)' }, rows)).toEqual([]);
  });

  it('matches the requester by full name, not by search-style substring', () => {
    expect(visibleRequests({ role: 'requester', name: 'Avery' }, rows)).toEqual([]);
  });

  it('never lets a search or status filter bring back a row the role cannot see', () => {
    const statuses: (RequestStatus | '')[] = ['', 'draft', 'in_review', 'awaiting_approval', 'approved', 'rejected'];
    for (const actor of Object.values(actors)) {
      const allowed = new Set(ids(visibleRequests(actor, rows)));
      for (const status of statuses) {
        for (const query of ['', 'req', 'jordan', 'delivery']) {
          const result = filterRequests(visibleRequests(actor, rows), { query, status });
          expect(result.every((r) => allowed.has(r.id))).toBe(true);
        }
      }
    }
  });

  it('gives a Viewer nothing when filtering to drafts', () => {
    expect(filterRequests(visibleRequests(actors.viewer, rows), { status: 'draft' })).toEqual([]);
  });

  it('cannot find internal notes by searching, even as Admin', () => {
    expect(filterRequests(visibleRequests(actors.admin, rows), { query: 'Fixture note' })).toEqual([]);
  });

  it('keeps internal fields off filtered and sorted rows for roles that must not see them', () => {
    for (const actor of [actors.viewer, actors.requester]) {
      const shaped = sortRows(filterRequests(visibleRequests(actor, rows), {}), (r) => r.updatedOn, 'descending');
      for (const row of shaped) {
        expect(row).not.toHaveProperty('estimatedHours');
        expect(row).not.toHaveProperty('internalNote');
      }
    }
  });

  it('does not strip internal fields from the source data', () => {
    visibleRequests(actors.viewer, rows);
    expect(rows[2]).toHaveProperty('estimatedHours', 10);
  });

  it('holds the same rules on the sample data the demo ships with', () => {
    const total = sampleRequests.length;
    const byStatus = (s: RequestStatus) => sampleRequests.filter((r) => r.status === s).length;
    expect(visibleRequests(actors.viewer, sampleRequests)).toHaveLength(byStatus('approved'));
    expect(visibleRequests(actors.reviewer, sampleRequests)).toHaveLength(total - byStatus('draft'));
    expect(visibleRequests(actors.requester, sampleRequests)).toHaveLength(
      sampleRequests.filter((r) => r.requester === actors.requester.name).length,
    );
  });
});
