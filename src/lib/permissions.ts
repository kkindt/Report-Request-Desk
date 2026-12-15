/**
 * Permissions have two modes (see docs/decisions.md, 2026-12-15):
 *
 * - hide: the role must not see this data or action at all, so it is removed.
 * - explain: the role can't take this action but should know it exists, so it
 *   stays on screen as aria-disabled with the reason attached.
 *
 * Every check returns a Decision, so a screen never has to guess which mode
 * applies.
 */
export type Decision =
  | { allowed: true }
  | { allowed: false; mode: 'hide' }
  | { allowed: false; mode: 'explain'; reason: string };

export const allow = (): Decision => ({ allowed: true });
export const hide = (): Decision => ({ allowed: false, mode: 'hide' });
export const explain = (reason: string): Decision => ({ allowed: false, mode: 'explain', reason });

/** A policy maps each action to a rule that decides for a role and an optional subject. */
export type Policy<Role extends string, Action extends string, Subject = undefined> = {
  [A in Action]: (role: Role, subject: Subject) => Decision;
};

export function check<Role extends string, Action extends string, Subject>(
  policy: Policy<Role, Action, Subject>,
  role: Role,
  action: Action,
  subject: Subject,
): Decision {
  return policy[action](role, subject);
}

/** True when the decision lets the user act. */
export const isAllowed = (decision: Decision): boolean => decision.allowed;

/** True when the thing should be on screen at all (allowed, or explained). */
export const isVisible = (decision: Decision): boolean =>
  decision.allowed || decision.mode === 'explain';

/**
 * Removes fields a role must not see. Data is shaped before it reaches a
 * component, so hidden values never sit in the DOM or in React props.
 */
export function redact<T extends object, K extends keyof T>(record: T, hidden: readonly K[]): Omit<T, K> {
  const copy = { ...record };
  for (const key of hidden) delete copy[key];
  return copy;
}
