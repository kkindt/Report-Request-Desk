import { Button } from '../../components/Button/Button';
import { PermissionGate } from '../../components/PermissionGate/PermissionGate';
import { Tabs } from '../../components/Tabs/Tabs';
import { ApprovalFlow } from '../../patterns/ApprovalFlow/ApprovalFlow';
import {
  actionLabels,
  branchOptions,
  can,
  formatDay,
  formatLabels,
  neededByOptions,
  optionLabel,
  roleInfo,
  sectionOptions,
  visibleRequests,
  type Actor,
  type ReportRequest,
  type Role,
  type WorkflowAction,
} from '../../patterns/requests/domain';
import { BackLink, NoAccessPage, PageTitle } from '../page';

interface Props {
  request?: ReportRequest;
  actor: Actor;
  onEdit: (id: string) => void;
  /** Starts a new draft from this request. Offered to its requester after a rejection. */
  onCopy?: (id: string) => void;
  onAction: (id: string, action: WorkflowAction, note: string | undefined, doneText: string) => void;
  /** Without it, no "Switch to … to try it" shortcuts (live mode). */
  onTryAs?: (role: Role) => void;
}

export function RequestDetail({ request: raw, actor, onEdit, onCopy, onAction, onTryAs }: Props) {
  // Shape the record for this role first; if the role can't see it, it is not rendered at all.
  const request = raw ? visibleRequests(actor, [raw])[0] : undefined;

  if (!request) {
    return (
      <NoAccessPage title="Request not available" heading={`${roleInfo(actor.role).label}s can’t see this request`}>
        <p>It may not exist, or your role may not have access to it. Go back to the list to see the requests you can open.</p>
      </NoAccessPage>
    );
  }

  // A rejected request is final, so its requester starts again from a copy.
  const canCopy = request.status === 'rejected' && request.requester === actor.name && can(actor, 'create').allowed;

  const details = (
    <dl className="detail-list">
      <div><dt>Request ID</dt><dd className="mono">{request.id}</dd></div>
      <div><dt>Requester</dt><dd>{request.requester}</dd></div>
      <div><dt>Branch</dt><dd>{optionLabel(branchOptions, request.branch)}</dd></div>
      <div><dt>Format</dt><dd>{formatLabels[request.format]}</dd></div>
      <div><dt>Sections</dt><dd>{request.sections.map((s) => optionLabel(sectionOptions, s)).join(', ')}</dd></div>
      <div><dt>Needed by</dt><dd>{optionLabel(neededByOptions, request.neededBy)}</dd></div>
      <div className="detail-list__wide"><dt>Description</dt><dd>{request.description}</dd></div>
    </dl>
  );

  const history = (
    <ol className="history">
      {[...request.history].reverse().map((entry, index) => (
        <li key={`${entry.at}-${index}`}>
          <p className="history__meta">
            <time dateTime={entry.at}>{formatDay(entry.at)}</time> · {entry.by}, {roleInfo(entry.role).label}
          </p>
          <p className="history__text">{entry.text}</p>
          {entry.note && <p className="history__note">Note: {entry.note}</p>}
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <BackLink />
      <div className="page-header">
        <PageTitle>{request.title}</PageTitle>
        {canCopy && onCopy ? (
          <Button variant="primary" onClick={() => onCopy(request.id)}>Copy into a new draft</Button>
        ) : (
          <PermissionGate decision={can(actor, 'edit', request)}>
            <Button onClick={() => onEdit(request.id)}>Edit request</Button>
          </PermissionGate>
        )}
      </div>

      <div className="detail-layout">
        <div className="panel">
          <Tabs
            label="Request information"
            tabs={[
              { id: 'details', label: 'Details', panel: details },
              { id: 'history', label: `History (${request.history.length})`, panel: history },
            ]}
          />
          {/* Hide mode: internal fields were removed from the data for other roles, and this section is not drawn. */}
          <PermissionGate decision={can(actor, 'viewInternal')}>
            <section className="internal" aria-labelledby="internal-title">
              <h2 id="internal-title">Internal notes</h2>
              <p className="internal__lede">Only Reviewers and Admins see this section.</p>
              <dl className="detail-list">
                <div><dt>Estimate</dt><dd>{request.estimatedHours} hours</dd></div>
                <div className="detail-list__wide"><dt>Note</dt><dd>{request.internalNote}</dd></div>
              </dl>
            </section>
          </PermissionGate>
        </div>
        <ApprovalFlow
          request={request}
          actor={actor}
          onAction={(action, note) => onAction(request.id, action, note, actionLabels[action].done)}
          onTryAs={onTryAs}
        />
      </div>
    </>
  );
}
