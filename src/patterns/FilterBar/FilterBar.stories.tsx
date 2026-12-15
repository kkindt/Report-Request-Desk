import { useMemo, useState } from 'react';
import preview from '../../../.storybook/preview';
import { Select } from '../../components/Select/Select';
import { TextField } from '../../components/TextField/TextField';
import { RequestTable } from '../TableStates/RequestTable';
import { statusMeta, statusOrder, visibleRequests } from '../requests/domain';
import { sampleRequests } from '../requests/sampleRequests';
import { FilterBar } from './FilterBar';

function LiveExample() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const all = useMemo(() => visibleRequests({ role: 'admin', name: 'Morgan Placeholder (demo)' }, sampleRequests), []);
  const rows = all.filter(
    (r) => (!status || r.status === status) && (!query || r.title.toLowerCase().includes(query.trim().toLowerCase())),
  );
  const clear = () => {
    setQuery('');
    setStatus('');
  };
  return (
    <>
      <FilterBar label="Filter requests" resultCount={rows.length} totalCount={all.length} noun="requests" active={Boolean(query || status)} onClear={clear}>
        <TextField label="Search titles" type="search" value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off" />
        <Select
          label="Status"
          placeholder="All statuses"
          options={statusOrder.map((s) => ({ value: s, label: statusMeta[s].label }))}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        />
      </FilterBar>
      <RequestTable requests={rows} filtered={Boolean(query || status)} onClearFilters={clear} />
    </>
  );
}

const meta = preview.meta({
  title: 'Patterns/Filter bar',
  component: FilterBar,
  args: { label: 'Filter requests', resultCount: 7, totalCount: 20, noun: 'requests', children: null },
});

export const LiveResultsCount = meta.story({ name: 'Live results count', render: () => <LiveExample /> });
