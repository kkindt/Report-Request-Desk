import { DataTable, type Column } from '../../components/DataTable/DataTable';
import { LockIcon, SuccessIcon } from '../../lib/icons';
import type { Decision } from '../../lib/permissions';
import { can, roles, type ReportRequest, type RequestAction, type RequestStatus, type Role } from '../requests/domain';
import './PermissionScreens.css';

interface MatrixRow {
  action: RequestAction;
  label: string;
  /** The status the action is checked against. */
  status?: RequestStatus;
  own?: boolean;
}

const rows: MatrixRow[] = [
  { action: 'create', label: 'Create a request' },
  { action: 'edit', label: 'Edit own draft', status: 'draft', own: true },
  { action: 'submit', label: 'Submit own draft', status: 'draft', own: true },
  { action: 'sendForApproval', label: 'Send a request in review for approval', status: 'in_review' },
  { action: 'returnToRequester', label: 'Return a request in review', status: 'in_review' },
  { action: 'returnToRequester', label: 'Return a request awaiting approval', status: 'awaiting_approval' },
  { action: 'approve', label: 'Approve a request awaiting approval', status: 'awaiting_approval' },
  { action: 'reject', label: 'Reject a request awaiting approval', status: 'awaiting_approval' },
  { action: 'viewInternal', label: 'See estimated hours and internal notes' },
];

function decisionFor(row: MatrixRow, role: Role): Decision {
  const name = 'Matrix person';
  const request = row.status
    ? ({ status: row.status, requester: row.own ? name : 'Someone else' } as ReportRequest)
    : undefined;
  return can({ role, name }, row.action, request);
}

function Cell({ decision }: { decision: Decision }) {
  if (decision.allowed) {
    return <span className="ui-matrix__cell ui-matrix__cell--allowed"><SuccessIcon size={16} />Allowed</span>;
  }
  if (decision.mode === 'explain') {
    return <span className="ui-matrix__cell ui-matrix__cell--explain"><LockIcon size={16} />Shown with reason</span>;
  }
  return <span className="ui-matrix__cell ui-matrix__cell--hidden">Hidden</span>;
}

/**
 * Who can do what, read straight from the policy, so the table can't drift
 * from the rules the screens use. Pass `onlyRole` to show one role's column,
 * as a signed-in person would see it.
 */
export function PermissionMatrix({ onlyRole }: { onlyRole?: Role } = {}) {
  const shown = onlyRole ? roles.filter((r) => r.id === onlyRole) : roles;
  const columns: Column<MatrixRow>[] = [
    { id: 'action', header: 'Action', cell: (row) => row.label, rowHeader: true },
    ...shown.map((role) => ({
      id: role.id,
      header: onlyRole ? 'Your access' : role.label,
      cell: (row: MatrixRow) => <Cell decision={decisionFor(row, role.id)} />,
    })),
  ];
  // For one signed-in role, actions it can't even see are left out entirely.
  const shownRows = onlyRole
    ? rows.filter((row) => {
        const decision = decisionFor(row, onlyRole);
        return decision.allowed || decision.mode === 'explain';
      })
    : rows;
  return <DataTable caption={onlyRole ? `What you can do as ${shown[0].label}` : 'What each role can do'} columns={columns} rows={shownRows} getRowId={(row) => `${row.action}-${row.status ?? 'any'}`} />;
}
