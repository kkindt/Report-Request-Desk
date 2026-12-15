import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DataTable, type Column } from './DataTable';

interface Row { id: string; name: string; count: number }
const rows: Row[] = [
  { id: '1', name: 'Beta', count: 2 },
  { id: '2', name: 'Alpha', count: 10 },
  { id: '3', name: 'Gamma', count: 1 },
];
const columns: Column<Row>[] = [
  { id: 'name', header: 'Name', rowHeader: true, cell: (r) => r.name, sortValue: (r) => r.name, footer: 'Total' },
  { id: 'count', header: 'Count', align: 'end', cell: (r) => r.count, sortValue: (r) => r.count, footer: 13 },
];

const bodyNames = () =>
  within(screen.getAllByRole('rowgroup')[1]).getAllByRole('rowheader').map((cell) => cell.textContent);

describe('DataTable', () => {
  it('has a caption that also names its scroll region, plus column and row headers', () => {
    render(<DataTable caption="Counts" columns={columns} rows={rows} getRowId={(r) => r.id} />);
    expect(screen.getByRole('table', { name: 'Counts' })).toBeInTheDocument();
    const region = screen.getByRole('region', { name: 'Counts' });
    expect(region).toHaveAttribute('tabindex', '0');
    expect(screen.getAllByRole('columnheader')).toHaveLength(2);
    expect(screen.getByRole('rowheader', { name: 'Total' })).toBeInTheDocument();
  });

  it('sorts with a header button and reports it with aria-sort', async () => {
    render(<DataTable caption="Counts" columns={columns} rows={rows} getRowId={(r) => r.id} />);
    const header = screen.getByRole('columnheader', { name: /Name/ });
    expect(header).toHaveAttribute('aria-sort', 'none');
    await userEvent.click(within(header).getByRole('button'));
    expect(header).toHaveAttribute('aria-sort', 'ascending');
    expect(bodyNames()).toEqual(['Alpha', 'Beta', 'Gamma']);
    await userEvent.click(within(header).getByRole('button'));
    expect(header).toHaveAttribute('aria-sort', 'descending');
    expect(bodyNames()).toEqual(['Gamma', 'Beta', 'Alpha']);
  });

  it('selects rows with labelled checkboxes and a select-all box', async () => {
    const onSelectionChange = vi.fn();
    render(
      <DataTable caption="Counts" columns={columns} rows={rows} getRowId={(r) => r.id} selectable getRowLabel={(r) => r.name} onSelectionChange={onSelectionChange} />,
    );
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select Alpha' }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(['2']);
    expect((screen.getByRole('checkbox', { name: 'Select all rows' }) as HTMLInputElement).indeterminate).toBe(true);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select all rows' }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(['2', '1', '3']);
  });

  it('shows loading and empty content in a full-width cell', () => {
    const { rerender } = render(<DataTable caption="Counts" columns={columns} rows={rows} getRowId={(r) => r.id} loading />);
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Loading…')).toBeInTheDocument();
    rerender(<DataTable caption="Counts" columns={columns} rows={[]} getRowId={(r) => r.id} emptyContent="Nothing here yet" />);
    expect(screen.getByRole('cell', { name: 'Nothing here yet' })).toHaveAttribute('colspan', '2');
  });
});
