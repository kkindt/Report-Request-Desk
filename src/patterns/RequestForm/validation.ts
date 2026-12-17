import type { FieldError } from '../../components/ErrorSummary/ErrorSummary';
import type { ReportFormat, ReportRequest } from '../requests/domain';

export interface RequestFormValues {
  title: string;
  description: string;
  branch: string;
  format: ReportFormat | '';
  sections: string[];
  neededBy: string;
}

export const emptyRequest: RequestFormValues = {
  title: '',
  description: '',
  branch: '',
  format: '',
  sections: [],
  neededBy: '',
};

export const fieldIds: Record<keyof RequestFormValues, string> = {
  title: 'request-title',
  description: 'request-description',
  branch: 'request-branch',
  format: 'request-format',
  sections: 'request-sections',
  neededBy: 'request-needed-by',
};

export type FormStep = 'details' | 'format' | 'review';

const stepFields: Record<FormStep, Array<keyof RequestFormValues>> = {
  details: ['title', 'description', 'branch'],
  format: ['format', 'sections', 'neededBy'],
  review: ['title', 'description', 'branch', 'format', 'sections', 'neededBy'],
};

/** Each message says what is wrong and how to fix it, without apologising. */
export function validateField(field: keyof RequestFormValues, values: RequestFormValues): string | undefined {
  switch (field) {
    case 'title':
      if (!values.title.trim()) return 'Enter a title for the report';
      if (values.title.trim().length > 80) return 'Shorten the title to 80 characters or fewer';
      return undefined;
    case 'description':
      if (!values.description.trim()) return 'Describe what the report should show';
      if (values.description.trim().length < 20) return 'Add more detail to the description: at least 20 characters';
      return undefined;
    case 'branch':
      return values.branch ? undefined : 'Choose the branch the report is for';
    case 'format':
      return values.format ? undefined : 'Choose a report format';
    case 'sections':
      return values.sections.length > 0 ? undefined : 'Choose at least one section to include';
    case 'neededBy':
      return values.neededBy ? undefined : 'Choose when you need the report';
  }
}

export function validateStep(step: FormStep, values: RequestFormValues): FieldError[] {
  return stepFields[step].flatMap((field) => {
    const message = validateField(field, values);
    return message ? [{ fieldId: fieldIds[field], message }] : [];
  });
}

/** The form fields a request carries, so a request and the form can be converted both ways. */
type RequestFields = Pick<ReportRequest, keyof RequestFormValues>;

/** Fills the form from an existing request, to edit it or copy it into a new draft. */
export function toFormValues(request: RequestFields): RequestFormValues {
  return {
    title: request.title,
    description: request.description,
    branch: request.branch,
    format: request.format,
    sections: request.sections,
    neededBy: request.neededBy,
  };
}

/** Turns valid form values into request fields: text trimmed, and a format always set. */
export function fromFormValues(values: RequestFormValues): RequestFields {
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    branch: values.branch,
    format: values.format || 'table',
    sections: values.sections,
    neededBy: values.neededBy,
  };
}
