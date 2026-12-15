import { useRef, useState } from 'react';
import { Button } from '../../components/Button/Button';
import { CheckboxGroup } from '../../components/CheckboxGroup/CheckboxGroup';
import { ErrorSummary, type FieldError } from '../../components/ErrorSummary/ErrorSummary';
import { RadioGroup } from '../../components/RadioGroup/RadioGroup';
import { Select } from '../../components/Select/Select';
import { Stepper } from '../../components/Stepper/Stepper';
import { TextArea, TextField } from '../../components/TextField/TextField';
import { branchOptions, formatLabels, neededByOptions, sectionOptions, type ReportFormat } from '../requests/domain';
import { emptyRequest, fieldIds, validateStep, type FormStep, type RequestFormValues } from './validation';
import './RequestForm.css';

const steps: Array<{ id: FormStep; label: string }> = [
  { id: 'details', label: 'Details' },
  { id: 'format', label: 'Format' },
  { id: 'review', label: 'Check and submit' },
];

export interface RequestFormProps {
  initialValues?: RequestFormValues;
  onSubmit: (values: RequestFormValues) => void;
  onSaveDraft?: (values: RequestFormValues) => void;
  onCancel?: () => void;
  /** Heading for the whole form. */
  title?: string;
  /** Id for the form's h1, so a page can move focus to it after navigation. */
  headingId?: string;
}

const label = (options: Array<{ value: string; label: string }>, value: string) =>
  options.find((o) => o.value === value)?.label ?? 'Not given';

/**
 * A three-step request form. One state object holds every step's values,
 * so nothing is lost when moving between steps or after a failed submit
 * (WCAG 3.3.7). Each step checks its fields on Continue; a failure shows an
 * error summary that takes focus and links to each field.
 */
export function RequestForm({
  initialValues = emptyRequest,
  onSubmit,
  onSaveDraft,
  onCancel,
  title = 'New report request',
  headingId = 'request-form-title',
}: RequestFormProps) {
  const [values, setValues] = useState<RequestFormValues>(initialValues);
  const [stepIndex, setStepIndex] = useState(0);
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [attempt, setAttempt] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const step = steps[stepIndex];

  const errorFor = (field: keyof RequestFormValues) => errors.find((e) => e.fieldId === fieldIds[field])?.message;

  function update<K extends keyof RequestFormValues>(field: K, value: RequestFormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function goTo(index: number) {
    setErrors([]);
    setStepIndex(index);
    // The step heading is the same element on every step, so focus can move now.
    // The next thing a screen reader reads is where you are.
    headingRef.current?.focus();
  }

  function handleContinue() {
    const found = validateStep(step.id, values);
    setErrors(found);
    setAttempt((n) => n + 1);
    if (found.length > 0) return;
    if (step.id === 'review') {
      onSubmit(values);
      return;
    }
    goTo(stepIndex + 1);
  }

  return (
    <form
      className="ui-request-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        handleContinue();
      }}
      aria-labelledby={headingId}
    >
      <h1 id={headingId} tabIndex={-1} className="ui-request-form__title">{title}</h1>
      <Stepper steps={steps} currentIndex={stepIndex} onStepSelect={goTo} label="Request form steps" />

      {errors.length > 0 && <ErrorSummary key={attempt} errors={errors} />}

      <h2 ref={headingRef} tabIndex={-1} className="ui-request-form__step-title">
        {step.label}
      </h2>

      {step.id === 'details' && (
        <>
          <TextField
            id={fieldIds.title}
            label="Report title"
            hint="A short name people will recognise, such as “Weekly volume by branch”."
            required
            value={values.title}
            onChange={(e) => update('title', e.target.value)}
            error={errorFor('title')}
            autoComplete="off"
          />
          <TextArea
            id={fieldIds.description}
            label="What should the report show?"
            hint="Say who will read it and what decision it helps with. At least 20 characters."
            required
            value={values.description}
            onChange={(e) => update('description', e.target.value)}
            error={errorFor('description')}
          />
          <Select
            id={fieldIds.branch}
            label="Branch"
            placeholder="Choose a branch"
            required
            options={branchOptions}
            value={values.branch}
            onChange={(e) => update('branch', e.target.value)}
            error={errorFor('branch')}
          />
        </>
      )}

      {step.id === 'format' && (
        <>
          <RadioGroup
            id={fieldIds.format}
            legend="Report format"
            required
            options={(Object.keys(formatLabels) as ReportFormat[]).map((value) => ({ value, label: formatLabels[value] }))}
            value={values.format || undefined}
            onChange={(value) => update('format', value as ReportFormat)}
            error={errorFor('format')}
          />
          <CheckboxGroup
            id={fieldIds.sections}
            legend="Sections to include"
            hint="Choose all that apply."
            required
            options={sectionOptions}
            value={values.sections}
            onChange={(value) => update('sections', value)}
            error={errorFor('sections')}
          />
          <Select
            id={fieldIds.neededBy}
            label="Needed by"
            placeholder="Choose a timeframe"
            required
            options={neededByOptions}
            value={values.neededBy}
            onChange={(e) => update('neededBy', e.target.value)}
            error={errorFor('neededBy')}
          />
        </>
      )}

      {step.id === 'review' && (
        <dl className="ui-summary-list">
          {[
            { term: 'Report title', value: values.title || 'Not given', step: 0 },
            { term: 'Description', value: values.description || 'Not given', step: 0 },
            { term: 'Branch', value: label(branchOptions, values.branch), step: 0 },
            { term: 'Format', value: values.format ? formatLabels[values.format] : 'Not given', step: 1 },
            {
              term: 'Sections',
              value: values.sections.length ? values.sections.map((s) => label(sectionOptions, s)).join(', ') : 'Not given',
              step: 1,
            },
            { term: 'Needed by', value: label(neededByOptions, values.neededBy), step: 1 },
          ].map((row) => (
            <div key={row.term} className="ui-summary-list__row">
              <dt>{row.term}</dt>
              <dd>{row.value}</dd>
              <dd className="ui-summary-list__action">
                <Button variant="quiet" size="sm" onClick={() => goTo(row.step)}>
                  Change{' '}<span className="visually-hidden">{row.term.toLowerCase()}</span>
                </Button>
              </dd>
            </div>
          ))}
        </dl>
      )}

      <div className="ui-request-form__actions">
        <Button type="submit" variant="primary">
          {step.id === 'review' ? 'Submit request' : 'Continue'}
        </Button>
        {stepIndex > 0 && <Button onClick={() => goTo(stepIndex - 1)}>Back</Button>}
        {onSaveDraft && (
          <Button variant="quiet" onClick={() => onSaveDraft(values)}>
            Save as draft
          </Button>
        )}
        {onCancel && (
          <Button variant="quiet" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
