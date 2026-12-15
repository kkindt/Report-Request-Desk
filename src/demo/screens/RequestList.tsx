import { useMemo, useState } from 'react';
import { Button } from '../../components/Button/Button';
import { PermissionGate } from '../../components/PermissionGate/PermissionGate';
import { RadioGroup } from '../../components/RadioGroup/RadioGroup';
import { Select } from '../../components/Select/Select';
import { TextField } from '../../components/TextField/TextField';
import { FilterBar } from '../../patterns/FilterBar/FilterBar';
import { RequestTable, type TableState } from '../../patterns/TableStates/RequestTable';
import { can, roleInfo, statusMeta, statusOrder, visibleRequests, type Actor, type ReportRequest } from '../../patterns/requests/domain';

interface Props {
  requests: ReportRequest[];
  actor: Actor;
  onOpen: (id: string) => void;
  onCreate: () => void;
}

export function RequestList({ requests, actor, onOpen, onCreate }: Props) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [simulated, setSimulated] = useState<TableState>('ready');

  // Data a role must not see is removed here, before anything renders.
  const visible = useMemo(() => visibleRequests(actor, requests), [actor, requests]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return visible.filter(
      (r) =>
        (!status || r.status === status) &&
        (!q || r.title.toLowerCase().includes(q) || r.id.toLowerCase().includes(q) || r.requester.toLowerCase().includes(q)),
    );
  }, [visible, query, status]);

  const active = Boolean(query || status);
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
        <PermissionGate decision={createDecision}>
          <Button variant="primary" onClick={onCreate}>Create a request</Button>
        </PermissionGate>
      </div>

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
          caption={`Requests you can see as ${roleInfo(actor.role).label}`}
        />
      </div>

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
    </>
  );
}
