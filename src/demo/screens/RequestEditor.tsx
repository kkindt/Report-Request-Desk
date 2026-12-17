import { RequestForm } from '../../patterns/RequestForm/RequestForm';
import { toFormValues, type RequestFormValues } from '../../patterns/RequestForm/validation';
import { can, roleInfo, type Actor, type ReportRequest } from '../../patterns/requests/domain';
import { NoAccessPage, pageTitleId } from '../page';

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
      <NoAccessPage
        title={request ? 'Edit request' : 'New request'}
        heading={`${roleInfo(actor.role).label}s can’t ${request ? 'edit this request' : 'create requests'}`}
      >
        <p>{decision.mode === 'explain' ? decision.reason : 'Your role does not have access to this page.'}</p>
      </NoAccessPage>
    );
  }

  const source = request ?? copyFrom;
  return (
    <div className="panel">
      <RequestForm
        title={request ? `Edit ${request.id}` : copyFrom ? `New request from ${copyFrom.id}` : 'New report request'}
        headingId={pageTitleId}
        initialValues={source ? toFormValues(source) : undefined}
        onSubmit={(values) => onDone(values, true)}
        onSaveDraft={(values) => onDone(values, false)}
        onCancel={onCancel}
      />
    </div>
  );
}
