import { useState, type ReactNode } from 'react';
import './RequestTable.css';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { DataTable, type Column, type SortState } from '../../components/DataTable/DataTable';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Pagination } from '../../components/Pagination/Pagination';
import { StatusBadge } from '../../components/StatusBadge/StatusBadge';
import { branchOptions, formatDay, statusMeta, type VisibleRequest } from '../requests/domain';
import { pageOf, sortRows } from '../requests/query';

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
  /** Leaves out the Requester column, for a role that only sees its own requests. */
  hideRequester?: boolean;
  /** Opens a request. Rendered as a link-style button in the title cell. */
  onOpen?: (id: string) => void;
  /** Shown when the role has no access to any rows. */
  noAccess?: boolean;
  pageSize?: number;
  caption?: string;
}

const branchLabel = (value: string) => branchOptions.find((b) => b.value === value)?.label ?? value;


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
  hideRequester = false,
}: RequestTableProps) {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortState | null>({ columnId: 'updated', direction: 'descending' });

  const showInternal = requests.some((r) => r.estimatedHours !== undefined);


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
      footer: showInternal ? `Total estimate, all ${requests.length} ${requests.length === 1 ? 'request' : 'requests'}` : undefined,
    },
    // Status comes right after the title so it stays in view on narrow screens.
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
    { id: 'branch', header: 'Branch', sortValue: (r) => branchLabel(r.branch), cell: (r) => branchLabel(r.branch) },
    { id: 'updated', header: 'Last updated', sortValue: (r) => r.updatedOn, cell: (r) => formatDay(r.updatedOn) },
  ];

  if (!hideRequester) {
    columns.splice(2, 0, { id: 'requester', header: 'Requester', sortValue: (r) => r.requester, cell: (r) => r.requester });
  }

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
  const sorted = sort && sortColumn?.sortValue ? sortRows(requests, sortColumn.sortValue, sort.direction) : requests;
  // Filters can shrink the list under the current page; pageOf clamps instead of syncing state.
  const { rows: pageRows, page: currentPage, pageCount } = pageOf(sorted, page, pageSize);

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
