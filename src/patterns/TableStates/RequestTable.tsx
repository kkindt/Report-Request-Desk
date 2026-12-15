import { useState, type ReactNode } from 'react';
import './RequestTable.css';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { DataTable, type Column, type SortState } from '../../components/DataTable/DataTable';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Pagination } from '../../components/Pagination/Pagination';
import { StatusBadge } from '../../components/StatusBadge/StatusBadge';
import { branchOptions, statusMeta, type VisibleRequest } from '../requests/domain';

export type TableState = 'ready' | 'loading' | 'error';

export interface RequestTableProps {
  requests: VisibleRequest[];
  state?: TableState;
  /** True when filters are hiding rows, so "no results" is shown instead of "nothing yet". */
  filtered?: boolean;
  onRetry?: () => void;
  onClearFilters?: () => void;
  /** Shown in the "nothing yet" state, such as a "Create a request" button. */
  emptyAction?: ReactNode;
  /** Opens a request. Rendered as a link-style button in the title cell. */
  onOpen?: (id: string) => void;
  /** Shown when the role has no access to any rows. */
  noAccess?: boolean;
  pageSize?: number;
  caption?: string;
}

const branchLabel = (value: string) => branchOptions.find((b) => b.value === value)?.label ?? value;

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

/**
 * The request table with all of its states: loading, error with retry,
 * nothing yet, no results for the filters, no permission, and ready.
 * Columns follow the data: if the role's rows carry no estimate, the
 * estimate column and its total are not drawn.
 */
export function RequestTable({
  requests,
  state = 'ready',
  filtered,
  onRetry,
  onClearFilters,
  emptyAction,
  onOpen,
  noAccess,
  pageSize = 8,
  caption = 'Report requests',
}: RequestTableProps) {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortState | null>({ columnId: 'updated', direction: 'descending' });
  const pageCount = Math.max(1, Math.ceil(requests.length / pageSize));
  const showInternal = requests.some((r) => r.estimatedHours !== undefined);

  // Filters can shrink the list under the current page; clamp instead of syncing state.
  const currentPage = Math.min(page, pageCount);

  if (state === 'error') {
    return (
      <Alert
        tone="error"
        title="The requests didn’t load"
        action={onRetry && <Button onClick={onRetry}>Try again</Button>}
      >
        <p>Check your connection, then try again. Nothing you entered has been lost.</p>
      </Alert>
    );
  }

  const columns: Column<VisibleRequest>[] = [
    {
      id: 'title',
      header: 'Request',
      rowHeader: true,
      sortValue: (r) => r.title,
      cell: (r) => (
        <span className="ui-request-cell">
          {onOpen ? (
            <button type="button" className="ui-link-button" onClick={() => onOpen(r.id)}>
              {r.title}
            </button>
          ) : (
            r.title
          )}
          <span className="ui-request-cell__id">{r.id}</span>
        </span>
      ),
      footer: showInternal ? 'Total' : undefined,
    },
    { id: 'requester', header: 'Requester', sortValue: (r) => r.requester, cell: (r) => r.requester },
    { id: 'branch', header: 'Branch', sortValue: (r) => branchLabel(r.branch), cell: (r) => branchLabel(r.branch) },
    {
      id: 'status',
      header: 'Status',
      sortValue: (r) => statusMeta[r.status].label,
      cell: (r) => (
        <StatusBadge tone={statusMeta[r.status].tone} icon={statusMeta[r.status].icon}>
          {statusMeta[r.status].label}
        </StatusBadge>
      ),
    },
    { id: 'updated', header: 'Last updated', sortValue: (r) => r.updatedOn, cell: (r) => formatDate(r.updatedOn) },
  ];

  if (showInternal) {
    columns.push({
      id: 'hours',
      header: 'Estimate (hours)',
      headerText: 'Estimate',
      align: 'end',
      sortValue: (r) => r.estimatedHours ?? 0,
      cell: (r) => r.estimatedHours,
      footer: requests.reduce((sum, r) => sum + (r.estimatedHours ?? 0), 0),
    });
  }

  // Sort the full list before paging, so page 2 continues page 1.
  const sortColumn = columns.find((c) => c.id === sort?.columnId);
  const sorted =
    sort && sortColumn?.sortValue
      ? [...requests].sort((a, b) => {
          const av = sortColumn.sortValue!(a);
          const bv = sortColumn.sortValue!(b);
          const result = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv));
          return sort.direction === 'ascending' ? result : -result;
        })
      : requests;
  const pageRows = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const empty = noAccess ? (
    <EmptyState kind="no-permission" title="Your role can’t see any requests">
      <p>Viewers see approved reports only, and none are approved yet. An Admin can change your access.</p>
    </EmptyState>
  ) : filtered ? (
    <EmptyState
      kind="no-results"
      title="No requests match these filters"
      action={onClearFilters && <Button onClick={onClearFilters}>Clear filters</Button>}
    >
      <p>Try a shorter search, or choose a different status.</p>
    </EmptyState>
  ) : (
    <EmptyState kind="empty" title="No requests yet" action={emptyAction}>
      <p>Requests you create appear here, with their status and who acts next.</p>
    </EmptyState>
  );

  return (
    <div className="ui-request-table">
      <DataTable
        caption={caption}
        columns={columns}
        rows={pageRows}
        getRowId={(r) => r.id}
        sort={sort}
        onSortChange={(next) => {
          setSort(next);
          setPage(1);
        }}
        loading={state === 'loading'}
        emptyContent={empty}
      />
      {state === 'ready' && (
        <div className="ui-request-table__footer">
          <Pagination page={currentPage} pageCount={pageCount} onPageChange={setPage} label="Request table pages" />
        </div>
      )}
    </div>
  );
}
