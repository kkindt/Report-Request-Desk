import { applyAction, branchOptions, can, optionLabel, roleThatCan, visibleRequests, waitingOn, type Actor } from './domain';
import { sampleRequests } from './sampleRequests';

const viewer: Actor = { role: 'viewer', name: 'Vic Romero' };
const requester: Actor = { role: 'requester', name: 'Avery Chen' };
const reviewer: Actor = { role: 'reviewer', name: 'Riley Novak' };
const admin: Actor = { role: 'admin', name: 'Morgan Diaz' };
const find = (status: string) => sampleRequests.find((r) => r.status === status)!;

describe('visibleRequests', () => {
  it('gives each role only the rows it may see', () => {
    expect(visibleRequests(viewer, sampleRequests).every((r) => r.status === 'approved')).toBe(true);
    expect(visibleRequests(requester, sampleRequests).every((r) => r.requester === requester.name)).toBe(true);
    expect(visibleRequests(reviewer, sampleRequests).some((r) => r.status === 'draft')).toBe(false);
    expect(visibleRequests(admin, sampleRequests)).toHaveLength(sampleRequests.length);
  });

  it('removes internal fields from the data, not just from the screen', () => {
    for (const row of visibleRequests(requester, sampleRequests)) {
      expect(row).not.toHaveProperty('estimatedHours');
      expect(row).not.toHaveProperty('internalNote');
    }
    expect(visibleRequests(reviewer, sampleRequests)[0]).toHaveProperty('estimatedHours');
  });
});

describe('requestPolicy', () => {
  it('explains unavailable actions a role should know about', () => {
    const decision = can(reviewer, 'approve', find('awaiting_approval'));
    expect(decision).toMatchObject({ allowed: false, mode: 'explain' });
    expect(can(viewer, 'create')).toMatchObject({ allowed: false, mode: 'explain' });
  });

  it('hides actions a role has no business seeing', () => {
    expect(can(viewer, 'approve', find('awaiting_approval'))).toEqual({ allowed: false, mode: 'hide' });
    expect(can(requester, 'returnToRequester', find('in_review'))).toEqual({ allowed: false, mode: 'hide' });
  });

  it('allows the right role at the right status', () => {
    expect(can(admin, 'approve', find('awaiting_approval')).allowed).toBe(true);
    expect(can(admin, 'approve', find('in_review')).allowed).toBe(false);
    expect(can(reviewer, 'sendForApproval', find('in_review')).allowed).toBe(true);
  });
});

describe('applyAction', () => {
  it('moves the request and records who did it', () => {
    const next = applyAction(find('awaiting_approval'), 'reject', admin, 'Duplicate', '2026-12-15');
    expect(next.status).toBe('rejected');
    expect(next.history.at(-1)).toMatchObject({ by: admin.name, text: 'Rejected the request', note: 'Duplicate' });
  });

  it('refuses a step the policy does not allow, so the UI cannot skip it', () => {
    expect(() => applyAction(find('awaiting_approval'), 'approve', reviewer)).toThrow('reviewer cannot approve');
  });
});

describe('waitingOn', () => {
  it('finds the requests where the role can take the next step', () => {
    const as = (role: 'requester' | 'reviewer' | 'admin' | 'viewer', name: string) => {
      const actor = { role, name };
      return waitingOn(actor, visibleRequests(actor, sampleRequests)).map((r) => r.status);
    };
    expect(new Set(as('requester', 'Avery Chen'))).toEqual(new Set(['draft']));
    expect(new Set(as('reviewer', 'Riley Novak'))).toEqual(new Set(['in_review']));
    expect(new Set(as('admin', 'Morgan Diaz'))).toEqual(new Set(['awaiting_approval']));
    expect(as('viewer', 'Vic Romero')).toEqual([]);
  });
});

describe('roleThatCan', () => {
  it('names the role that may take an action', () => {
    const awaiting = sampleRequests.find((r) => r.status === 'awaiting_approval')!;
    const inReview = sampleRequests.find((r) => r.status === 'in_review')!;
    expect(roleThatCan('create')).toBe('requester');
    expect(roleThatCan('approve', awaiting)).toBe('admin');
    expect(roleThatCan('sendForApproval', inReview)).toBe('reviewer');
  });
});

describe('returning a request for changes', () => {
  it('lets an Admin return a request awaiting approval to draft, with a note', () => {
    const awaiting = sampleRequests.find((r) => r.status === 'awaiting_approval')!;
    expect(can(admin, 'returnToRequester', awaiting).allowed).toBe(true);
    const returned = applyAction(awaiting, 'returnToRequester', admin, 'Add the branch breakdown');
    expect(returned.status).toBe('draft');
    expect(returned.history.at(-1)?.note).toBe('Add the branch breakdown');
  });

  it('does not let an Admin return a request that is still in review', () => {
    const inReview = sampleRequests.find((r) => r.status === 'in_review')!;
    expect(can(admin, 'returnToRequester', inReview)).toEqual({ allowed: false, mode: 'hide' });
  });
});

describe('optionLabel', () => {
  it('finds the label for a value, and falls back for an unknown one', () => {
    expect(optionLabel(branchOptions, 'north')).toBe('North branch');
    expect(optionLabel(branchOptions, 'moon')).toBe('moon');
    expect(optionLabel(branchOptions, '', 'Not given')).toBe('Not given');
  });
});
