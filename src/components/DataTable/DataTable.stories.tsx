import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { Button } from '../Button/Button';
import { EmptyState } from '../EmptyState/EmptyState';
import { DataTable, type Column } from './DataTable';

interface Row {
  id: string;
  branch: string;
  requests: number;
  hours: number;
}

const rows: Row[] = [
  { id: 'n', branch: 'North Branch (sample)', requests: 6, hours: 31 },
  { id: 's', branch: 'South Branch (sample)', requests: 4, hours: 18 },
  { id: 'e', branch: 'East Branch (sample)', requests: 7, hours: 42 },
  { id: 'w', branch: 'West Branch (sample)', requests: 3, hours: 11 },
];

const columns: Column<Row>[] = [
  { id: 'branch', header: 'Branch', rowHeader: true, cell: (r) => r.branch, sortValue: (r) => r.branch, footer: 'Total' },
  { id: 'requests', header: 'Requests', align: 'end', cell: (r) => r.requests, sortValue: (r) => r.requests, footer: 20 },
  { id: 'hours', header: 'Estimated hours', headerText: 'Estimated hours', align: 'end', cell: (r) => r.hours, sortValue: (r) => r.hours, footer: 102 },
  { id: 'actions', header: 'Actions', cell: (r) => <Button size="sm">View{' '}<span className="visually-hidden">{r.branch}</span></Button> },
];

const RowTable = DataTable<Row>;

const meta = preview.meta({
  title: 'Components/DataTable',
  component: RowTable,
  args: { caption: 'Requests by branch (invented figures)', columns, rows, getRowId: (r: Row) => r.id },
});

export const Sortable = meta.story({ args: { defaultSort: { columnId: 'branch', direction: 'ascending' } } });

function SelectableExample() {
  const [selected, setSelected] = useState<string[]>(['e']);
  return (
    <>
      <DataTable
        caption="Requests by branch (invented figures)"
        columns={columns}
        rows={rows}
        getRowId={(r) => r.id}
        selectable
        selectedIds={selected}
        onSelectionChange={setSelected}
        getRowLabel={(r) => r.branch}
      />
      <p style={{ marginTop: '1rem' }}>{selected.length} selected</p>
    </>
  );
}

export const Selectable = meta.story({ render: () => <SelectableExample /> });
export const Loading = meta.story({ args: { loading: true } });
export const Empty = meta.story({
  args: {
    rows: [],
    emptyContent: <EmptyState title="No branches yet" headingLevel={3}><p>Branches appear here when requests come in.</p></EmptyState>,
  },
});
export const NarrowScreen = meta.story({
  name: 'Narrow screen (scrolls)',
  globals: { viewport: { value: 'small' } },
});
