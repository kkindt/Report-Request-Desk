import { ErrorIcon, SuccessIcon } from '../../lib/icons';
import './Stepper.css';

export interface StepItem {
  id: string;
  label: string;
  /**
   * How a finished step ended, when "Done" is not enough. A negative outcome
   * (such as a rejection) shows the error icon and its word instead of the
   * check mark, so the result never relies on color alone.
   */
  outcome?: { text: string; negative?: boolean };
}

export interface StepperProps {
  steps: StepItem[];
  /** Zero-based index of the current step. Pass steps.length when every step is done. */
  currentIndex: number;
  /** Lets the user go back to a finished step. Upcoming steps are never links. */
  onStepSelect?: (index: number) => void;
  label?: string;
}

/**
 * An ordered list of steps. The current step carries aria-current="step",
 * and each step says in words whether it is done, current or not started.
 * Keeping entered values between steps is the form's job: it holds one state
 * object for all steps (see the RequestForm pattern).
 */
export function Stepper({ steps, currentIndex, onStepSelect, label = 'Progress' }: StepperProps) {
  return (
    <nav className="ui-stepper" aria-label={label}>
      <p className="ui-stepper__summary">
        {currentIndex >= steps.length ? `All ${steps.length} steps done` : `Step ${currentIndex + 1} of ${steps.length}`}
      </p>
      <ol className="ui-stepper__list">
        {steps.map((step, index) => {
          const state = index < currentIndex ? 'done' : index === currentIndex ? 'current' : 'upcoming';
          const negative = state === 'done' && step.outcome?.negative === true;
          const status =
            state === 'done' && step.outcome ? step.outcome.text : { done: 'Done', current: 'Current step', upcoming: 'Not started' }[state];
          const content = (
            <>
              <span className="ui-stepper__marker" aria-hidden="true">
                {negative ? <ErrorIcon size={18} /> : state === 'done' ? <SuccessIcon size={18} /> : index + 1}
              </span>
              <span className="ui-stepper__text">
                <span className="ui-stepper__label">{step.label}</span>
                <span className="ui-stepper__status">{status}</span>
              </span>
            </>
          );
          return (
            <li
              key={step.id}
              className={`ui-stepper__step ui-stepper__step--${state}${negative ? ' ui-stepper__step--negative' : ''}`}
              aria-current={state === 'current' ? 'step' : undefined}
            >
              {state === 'done' && onStepSelect ? (
                <button type="button" className="ui-stepper__button" onClick={() => onStepSelect(index)}>
                  {content}
                </button>
              ) : (
                <span className="ui-stepper__button">{content}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
