import { EmptyState } from '../../components/EmptyState/EmptyState';
import { RequestForm } from '../../patterns/RequestForm/RequestForm';
import type { RequestFormValues } from '../../patterns/RequestForm/validation';
import { can, roleInfo, type Actor, type ReportRequest } from '../../patterns/requests/domain';
import { href } from '../router';

interface Props {
  request?: ReportRequest;
  /** Starts a new request with this one's details, such as after a rejection. */
  copyFrom?: ReportRequest;
  actor: Actor;
  onDone: (values: RequestFormValues, submit: boolean) => void;
  onCancel: () => void;
}

export function RequestEditor({ request, copyFrom, actor, onDone, onCancel }: Props) {
  const decision = request ? can(actor, 'edit', request) : can(actor, 'create');

  if (!decision.allowed) {
    return (
      <>
        <p className="back-link"><a href={href({ name: 'list' })}>Back to requests</a></p>
        <h1 id="page-title" tabIndex={-1}>{request ? 'Edit request' : 'New request'}</h1>
        <div className="panel">
          <EmptyState kind="no-permission" title={`${roleInfo(actor.role).label}s can’t ${request ? 'edit this request' : 'create requests'}`} headingLevel={2}>
            <p>{decision.mode === 'explain' ? decision.reason : 'Your role does not have access to this page.'}</p>
          </EmptyState>
        </div>
      </>
    );
  }

  const source = request ?? copyFrom;
  return (
    <div className="panel">
      <RequestForm
        title={request ? `Edit ${request.id}` : copyFrom ? `New request from ${copyFrom.id}` : 'New report request'}
        headingId="page-title"
        initialValues={
          source
            ? {
                title: source.title,
                description: source.description,
                branch: source.branch,
                format: source.format,
                sections: source.sections,
                neededBy: source.neededBy,
              }
            : undefined
        }
        onSubmit={(values) => onDone(values, true)}
        onSaveDraft={(values) => onDone(values, false)}
        onCancel={onCancel}
      />
    </div>
  );
}
