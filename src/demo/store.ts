import { useEffect, useReducer } from 'react';
import { applyAction, type Actor, type ReportRequest, type WorkflowAction } from '../patterns/requests/domain';
import { sampleRequests } from '../patterns/requests/sampleRequests';
import type { RequestFormValues } from '../patterns/RequestForm/validation';

type Event =
  | { type: 'create'; values: RequestFormValues; actor: Actor; submit: boolean; from?: string }
  | { type: 'update'; id: string; values: RequestFormValues; actor: Actor; submit: boolean }
  | { type: 'workflow'; id: string; action: WorkflowAction; actor: Actor; note?: string }
  | { type: 'reset' };

const storageKey = 'rrd-requests-v1';
const today = () => new Date().toISOString().slice(0, 10);

function fromValues(values: RequestFormValues): Pick<ReportRequest, 'title' | 'description' | 'branch' | 'format' | 'sections' | 'neededBy'> {
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    branch: values.branch,
    format: values.format || 'table',
    sections: values.sections,
    neededBy: values.neededBy,
  };
}

function nextId(requests: ReportRequest[]): string {
  const max = Math.max(100, ...requests.map((r) => Number(r.id.replace('REQ-', '')) || 0));
  return `REQ-${max + 1}`;
}

export function reducer(state: ReportRequest[], event: Event): ReportRequest[] {
  switch (event.type) {
    case 'create': {
      const draft: ReportRequest = {
        id: nextId(state),
        ...fromValues(event.values),
        requester: event.actor.name,
        status: 'draft',
        updatedOn: today(),
        estimatedHours: 4,
        internalNote: 'New request. Not estimated yet.',
        history: [{ at: today(), by: event.actor.name, role: event.actor.role, text: event.from ? `Created the request from ${event.from}` : 'Created the request' }],
      };
      return [event.submit ? applyAction(draft, 'submit', event.actor) : draft, ...state];
    }
    case 'update':
      return state.map((r) => {
        if (r.id !== event.id) return r;
        const updated = { ...r, ...fromValues(event.values), updatedOn: today() };
        return event.submit ? applyAction(updated, 'submit', event.actor) : updated;
      });
    case 'workflow':
      return state.map((r) => (r.id === event.id ? applyAction(r, event.action, event.actor, event.note) : r));
    case 'reset':
      return sampleRequests;
  }
}

function load(): ReportRequest[] {
  try {
    const saved = sessionStorage.getItem(storageKey);
    if (saved) return JSON.parse(saved) as ReportRequest[];
  } catch {
    // Storage can be unavailable (private mode); fall back to the sample data.
  }
  return sampleRequests;
}

/** Requests live in memory and in sessionStorage, so a reload keeps the demo where it was. */
export function useRequests() {
  const [requests, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(requests));
    } catch {
      // Ignore: the demo still works without storage.
    }
  }, [requests]);
  return [requests, dispatch] as const;
}
