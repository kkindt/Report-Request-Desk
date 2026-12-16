import { useMemo, useState } from 'react';
import { href } from '../router';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { PermissionGate } from '../../components/PermissionGate/PermissionGate';
import { RadioGroup } from '../../components/RadioGroup/RadioGroup';
import { Select } from '../../components/Select/Select';
import { TextField } from '../../components/TextField/TextField';
import { FilterBar } from '../../patterns/FilterBar/FilterBar';
import { RequestTable, type TableState } from '../../patterns/TableStates/RequestTable';
import { can, roleInfo, statusMeta, statusOrder, visibleRequests, type Actor, type ReportRequest, type RequestStatus, type Role, waitingOn } from '../../patterns/requests/domain';
import { filterRequests, hasActiveFilters, type RequestFilters } from '../../patterns/requests/query';

interface Props {
  requests: ReportRequest[];
  actor: Actor;
  onOpen: (id: string) => void;
  onCreate: () => void;
  /** Without it, the "Switch to … to try it" shortcut is not shown (live mode). */
  onTryAs?: (role: Role) => void;
  /** Demo mode: shows the guided start and the table-state controls. */
  demo?: boolean;
}

const waitingText: Record<Actor['role'], string> = {
  requester: 'Drafts you haven’t submitted yet.',
  reviewer: 'Submitted requests that need checking.',
  admin: 'Checked requests that need your decision.',
  viewer: '',
};

export function RequestList({ requests, actor, onOpen, onCreate, onTryAs, demo = true }: Props) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [simulated, setSimulated] = useState<TableState>('ready');
  const [guideOpen, setGuideOpen] = useState(() => {
    try {
      return sessionStorage.getItem('rrd-guide-dismissed') !== 'yes';
    } catch {
      return true;
    }
  });

  function dismissGuide() {
    setGuideOpen(false);
    try {
      sessionStorage.setItem('rrd-guide-dismissed', 'yes');
    } catch {
      // Dismissed for this visit only.
    }
    document.getElementById('page-title')?.focus();
  }

  // Data a role must not see is removed here, before anything renders.
  const visible = useMemo(() => visibleRequests(actor, requests), [actor, requests]);
  const filters: RequestFilters = { query, status: status as RequestStatus | '' };
  const filtered = useMemo(() => filterRequests(visible, { query, status: status as RequestStatus | '' }), [visible, query, status]);

  const active = hasActiveFilters(filters);
  // What this role should do next, worked out from the same policy as the buttons.
  const waiting = useMemo(() => waitingOn(actor, visible), [actor, visible]);
  const waitingStatus = waiting[0]?.status;
  const showingQueue = Boolean(waitingStatus) && status === waitingStatus && !query;
  const createDecision = can(actor, 'create');

  function clear() {
    setQuery('');
    setStatus('');
    document.getElementById('filter-search')?.focus();
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 id="page-title" tabIndex={-1}>Report requests</h1>
          <p className="page-lede">{roleInfo(actor.role).summary}</p>
        </div>
        <div className="page-header__actions">
          <PermissionGate decision={createDecision}>
            <Button variant="primary" onClick={onCreate}>Create a request</Button>
          </PermissionGate>
          {onTryAs && !createDecision.allowed && createDecision.mode === 'explain' && (
            <Button variant="quiet" size="sm" onClick={() => onTryAs('requester')}>Switch to Requester to try it</Button>
          )}
        </div>
      </div>

      {demo && guideOpen && (
        <Alert tone="info" title="New here? Try the whole flow in about two minutes" onDismiss={dismissGuide}>
          <ol className="guide-steps">
            <li>As <strong>Requester</strong>, create a request and submit it.</li>
            <li>Switch to <strong>Reviewer</strong> in <a href={href({ name: 'settings' })}>Settings</a>, open it and send it for approval.</li>
            <li>Switch to <strong>Admin</strong> and approve it, reject it, or return it for changes.</li>
            <li>Switch to <strong>Viewer</strong> to see what a read-only role sees.</li>
          </ol>
          <p>
            Locked buttons say why they are locked. <a href={href({ name: 'help' })}>Help</a> has more, and Settings has live mode.
          </p>
        </Alert>
      )}

      {waiting.length > 0 && (
        <Alert
          tone="info"
          title={`${waiting.length} ${waiting.length === 1 ? 'request is' : 'requests are'} waiting on you`}
          action={
            !showingQueue && waitingStatus ? (
              <Button onClick={() => { setQuery(''); setStatus(waitingStatus); }}>Show {waiting.length === 1 ? 'it' : 'them'}</Button>
            ) : undefined
          }
        >
          <p>{waitingText[actor.role]}</p>
        </Alert>
      )}

      <div className="panel">
        <FilterBar label="Filter requests" resultCount={filtered.length} totalCount={visible.length} noun="requests" active={active} onClear={clear}>
          <TextField id="filter-search" label="Search" hint="Title, ID or requester" type="search" value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off" />
          <Select
            id="filter-status"
            label="Status"
            placeholder="All statuses"
            options={statusOrder.map((s) => ({ value: s, label: statusMeta[s].label }))}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          />
        </FilterBar>

        <RequestTable
          requests={filtered}
          state={simulated}
          filtered={active}
          noAccess={visible.length === 0 && actor.role === 'viewer'}
          onOpen={onOpen}
          onRetry={() => setSimulated('ready')}
          onClearFilters={clear}
          emptyAction={createDecision.allowed ? <Button variant="primary" onClick={onCreate}>Create a request</Button> : undefined}
          hideRequester={actor.role === 'requester'}
          caption={`Requests you can see as ${roleInfo(actor.role).label}`}
        />
      </div>

      {demo && (
      <details className="demo-controls">
        <summary>Demo controls: show other table states</summary>
        <RadioGroup
          legend="Table state"
          inline
          options={[
            { value: 'ready', label: 'Loaded' },
            { value: 'loading', label: 'Loading' },
            { value: 'error', label: 'Failed to load' },
          ]}
          value={simulated}
          onChange={(v) => setSimulated(v as TableState)}
        />
      </details>
      )}
    </>
  );
}
