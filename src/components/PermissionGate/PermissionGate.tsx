import { cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import type { Decision } from '../../lib/permissions';

export interface PermissionGateProps {
  /** The result of a permission check, from lib/permissions. */
  decision: Decision;
  /**
   * What to gate. For actions, pass one element that accepts
   * `disabledReason`, such as a Button. For data, pass anything.
   */
  children: ReactNode;
  /** Shown instead of the children when the decision is "hide". Usually nothing. */
  fallback?: ReactNode;
}

/**
 * Applies a permission decision in one of two modes:
 *
 * - hide: renders nothing (or the fallback), so data a role must not see is
 *   not in the page at all.
 * - explain: renders the action as aria-disabled with the reason shown and
 *   linked by aria-describedby. It stays focusable, so a keyboard or screen
 *   reader user learns why.
 */
export function PermissionGate({ decision, children, fallback = null }: PermissionGateProps) {
  if (decision.allowed) return <>{children}</>;
  if (decision.mode === 'hide') return <>{fallback}</>;
  if (isValidElement(children)) {
    return cloneElement(children as ReactElement<{ disabledReason?: string }>, { disabledReason: decision.reason });
  }
  return <>{fallback}</>;
}
