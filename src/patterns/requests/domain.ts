/**
 * The report request domain shared by the patterns and the demo: roles,
 * statuses, the permission policy and the workflow transitions. Everything
 * here is invented for the demo.
 */
import type { BadgeIcon, BadgeTone } from '../../components/StatusBadge/StatusBadge';
import { allow, check, explain, hide, redact, type Decision, type Policy } from '../../lib/permissions';

export type Role = 'viewer' | 'requester' | 'reviewer' | 'admin';

export interface RoleInfo {
  id: Role;
  label: string;
  /** The invented person the demo signs in as for this role. */
  person: string;
  summary: string;
}

export const roles: RoleInfo[] = [
  { id: 'viewer', label: 'Viewer', person: 'Vic Romero', summary: 'Reads approved reports. Cannot create or change requests.' },
  { id: 'requester', label: 'Requester', person: 'Avery Chen', summary: 'Creates requests and sees only their own.' },
  { id: 'reviewer', label: 'Reviewer', person: 'Riley Novak', summary: 'Checks submitted requests and sends them for approval or back to the requester.' },
  { id: 'admin', label: 'Admin', person: 'Morgan Diaz', summary: 'Approves, rejects or returns reviewed requests. Sees everything.' },
];

export const roleInfo = (role: Role): RoleInfo => roles.find((r) => r.id === role)!;

export type RequestStatus = 'draft' | 'in_review' | 'awaiting_approval' | 'approved' | 'rejected';

export const statusMeta: Record<RequestStatus, { label: string; tone: BadgeTone; icon: BadgeIcon }> = {
  draft: { label: 'Draft', tone: 'neutral', icon: 'draft' },
  in_review: { label: 'In review', tone: 'info', icon: 'info' },
  awaiting_approval: { label: 'Awaiting approval', tone: 'warning', icon: 'clock' },
  approved: { label: 'Approved', tone: 'success', icon: 'success' },
  rejected: { label: 'Rejected', tone: 'danger', icon: 'error' },
};

export const statusOrder: RequestStatus[] = ['draft', 'in_review', 'awaiting_approval', 'approved', 'rejected'];

export type ReportFormat = 'table' | 'chart' | 'both';

export const formatLabels: Record<ReportFormat, string> = {
  table: 'Table',
  chart: 'Chart with a table alternative',
  both: 'Table and chart',
};

export const sectionOptions: Option[] = [
  { value: 'totals', label: 'Totals by period' },
  { value: 'trend', label: 'Trend over time' },
  { value: 'breakdown', label: 'Breakdown by branch' },
  { value: 'notes', label: 'Written notes' },
];

export const neededByOptions: Option[] = [
  { value: 'this-week', label: 'This week' },
  { value: 'two-weeks', label: 'Within two weeks' },
  { value: 'this-month', label: 'This month' },
  { value: 'no-rush', label: 'No fixed date' },
];

export const branchOptions: Option[] = [
  { value: 'north', label: 'North branch' },
  { value: 'south', label: 'South branch' },
  { value: 'east', label: 'East branch' },
  { value: 'west', label: 'West branch' },
];

export interface Option {
  value: string;
  label: string;
}

/** The label for a stored option value, such as "north" → "North branch". Unknown values fall back. */
export const optionLabel = (options: Option[], value: string, fallback = value): string =>
  options.find((o) => o.value === value)?.label ?? fallback;

export interface HistoryEntry {
  at: string;
  by: string;
  role: Role;
  text: string;
  note?: string;
}

export interface ReportRequest {
  id: string;
  title: string;
  description: string;
  requester: string;
  branch: string;
  format: ReportFormat;
  sections: string[];
  neededBy: string;
  status: RequestStatus;
  updatedOn: string;
  /** Internal: Reviewer and Admin only. */
  estimatedHours: number;
  /** Internal: Reviewer and Admin only. */
  internalNote: string;
  history: HistoryEntry[];
}

/** Fields removed before data reaches a role that must not see them. */
export const internalFields = ['estimatedHours', 'internalNote'] as const;

export type VisibleRequest = Omit<ReportRequest, (typeof internalFields)[number]> &
  Partial<Pick<ReportRequest, (typeof internalFields)[number]>>;

/** The steps that move a request from one status to another. */
export type WorkflowAction = 'submit' | 'sendForApproval' | 'returnToRequester' | 'approve' | 'reject';

/** Everything the policy decides on: the workflow steps plus creating, editing and seeing internal fields. */
export type RequestAction = WorkflowAction | 'create' | 'edit' | 'viewInternal';

export interface Actor {
  role: Role;
  name: string;
}

type Subject = { request?: Pick<ReportRequest, 'status' | 'requester'>; actor: Actor };

const isOwn = ({ request, actor }: Subject) => request?.requester === actor.name;
const isFinal = (status?: RequestStatus) => status === 'approved' || status === 'rejected';

/**
 * Who may do what. Each rule returns allow, hide (the role must not see it)
 * or explain (the role should know it exists and why it is unavailable).
 */
export const requestPolicy: Policy<Role, RequestAction, Subject> = {
  create: (role) => {
    if (role === 'requester') return allow();
    if (role === 'viewer') return explain('Viewers can read approved reports but can’t create requests. Ask an Admin for Requester access.');
    if (role === 'reviewer') return explain('Reviewers check requests but don’t create them.');
    return explain('Admins decide on requests but don’t create them.');
  },

  edit: (role, subject) => {
    if (role !== 'requester' || !isOwn(subject)) return hide();
    return subject.request?.status === 'draft'
      ? allow()
      : explain('Only drafts can be edited. A Reviewer can return this request to you if it needs changes.');
  },

  submit: (role, subject) =>
    role === 'requester' && isOwn(subject) && subject.request?.status === 'draft' ? allow() : hide(),

  sendForApproval: (role, { request }) => {
    if (!request || isFinal(request.status) || request.status === 'draft') return hide();
    if (role === 'reviewer') {
      return request.status === 'in_review' ? allow() : explain('This request has already been sent for approval.');
    }
    if (role === 'requester') return explain('A Reviewer checks your request and sends it for approval.');
    if (role === 'admin') return explain('A Reviewer sends requests for approval. You approve or reject them after that.');
    return hide();
  },

  // A Reviewer returns a request during review; an Admin can also send one
  // back from approval instead of rejecting it outright.
  returnToRequester: (role, { request }) =>
    (role === 'reviewer' && request?.status === 'in_review') || (role === 'admin' && request?.status === 'awaiting_approval')
      ? allow()
      : hide(),

  approve: (role, { request }) => decide(role, request?.status),
  reject: (role, { request }) => decide(role, request?.status),

  viewInternal: (role) => (role === 'reviewer' || role === 'admin' ? allow() : hide()),
};

function decide(role: Role, status?: RequestStatus): Decision {
  if (!status || isFinal(status) || status === 'draft' || role === 'viewer') return hide();
  if (role === 'admin') {
    return status === 'awaiting_approval'
      ? allow()
      : explain('A Reviewer has to check this request before an Admin can decide on it.');
  }
  if (role === 'reviewer') return explain('Only an Admin can approve or reject. Send the request for approval when it is ready.');
  return explain('An Admin decides on your request after a Reviewer checks it.');
}

export function can(actor: Actor, action: RequestAction, request?: ReportRequest | VisibleRequest): Decision {
  return check(requestPolicy, actor.role, action, { request, actor });
}

/**
 * Shapes the request list for a role. Rows a role must not see are removed,
 * and internal fields are stripped, before anything renders.
 */
export function visibleRequests(actor: Actor, all: ReportRequest[]): VisibleRequest[] {
  const rows = all.filter((request) => {
    switch (actor.role) {
      case 'viewer':
        return request.status === 'approved';
      case 'requester':
        return request.requester === actor.name;
      case 'reviewer':
        return request.status !== 'draft';
      case 'admin':
        return true;
    }
  });
  return can(actor, 'viewInternal').allowed ? rows : rows.map((row) => redact(row, internalFields));
}

const transitions: Record<WorkflowAction, { to: RequestStatus; text: string }> = {
  submit: { to: 'in_review', text: 'Submitted the request' },
  sendForApproval: { to: 'awaiting_approval', text: 'Checked the request and sent it for approval' },
  returnToRequester: { to: 'draft', text: 'Returned the request for changes' },
  approve: { to: 'approved', text: 'Approved the request' },
  reject: { to: 'rejected', text: 'Rejected the request' },
};

/** Applies a workflow step. Throws if the actor is not allowed, so the UI can never skip the policy. */
export function applyAction(
  request: ReportRequest,
  action: WorkflowAction,
  actor: Actor,
  note?: string,
  today = new Date().toISOString().slice(0, 10),
): ReportRequest {
  const decision = can(actor, action, request);
  if (!decision.allowed) throw new Error(`${actor.role} cannot ${action} request ${request.id}`);
  const step = transitions[action];
  return {
    ...request,
    status: step.to,
    updatedOn: today,
    history: [...request.history, { at: today, by: actor.name, role: actor.role, text: step.text, note: note?.trim() || undefined }],
  };
}

export const actionLabels: Record<WorkflowAction, { button: string; done: string }> = {
  submit: { button: 'Submit request', done: 'Request submitted' },
  sendForApproval: { button: 'Send for approval', done: 'Request sent for approval' },
  returnToRequester: { button: 'Return to requester', done: 'Request returned to the requester' },
  approve: { button: 'Approve request', done: 'Request approved' },
  reject: { button: 'Reject request', done: 'Request rejected' },
};

/** Who acts next, in words, for each status. */
export const nextStepText: Record<RequestStatus, string> = {
  draft: 'The requester finishes the details and submits the request.',
  in_review: 'A Reviewer checks the request and sends it for approval, or returns it for changes.',
  awaiting_approval: 'An Admin approves or rejects the request, or returns it for changes.',
  approved: 'Nothing left to do. The report can be built.',
  rejected: 'Nothing left to do. The requester can copy it into a new draft and try again.',
};

/** Formats an ISO day (2026-12-10) as "Dec 10, 2026", the same way on every screen. */
export const formatDay = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

/** Workflow steps that move a request forward. A request where the role may take one is waiting on that role. */
const forwardActions: WorkflowAction[] = ['submit', 'sendForApproval', 'approve'];

/**
 * The requests waiting on this role: the ones where its next workflow step
 * is allowed by the policy. Drafts for a Requester, requests in review for a
 * Reviewer, requests awaiting approval for an Admin, none for a Viewer.
 */
export function waitingOn<T extends ReportRequest | VisibleRequest>(actor: Actor, requests: T[]): T[] {
  return requests.filter((request) => forwardActions.some((action) => can(actor, action, request).allowed));
}

/**
 * The first role that may take this action, for the demo's "Switch to … to
 * try it" buttons. Uses the demo person for each role, so actions only the
 * request's own requester can take are found only for that person's requests.
 */
export function roleThatCan(action: RequestAction, request?: ReportRequest | VisibleRequest): Role | undefined {
  return roles.find((r) => can({ role: r.id, name: r.person }, action, request).allowed)?.id;
}
