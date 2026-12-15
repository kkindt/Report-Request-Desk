import type { ReportRequest, RequestStatus } from './domain';

/**
 * Invented sample data: 20 report requests. Names, branches and numbers are
 * made up and say so. Kristopher will outline custom synthetic data later;
 * until then these stay obviously fake.
 */
const people = ['Avery Example (demo)', 'Jordan Test (demo)', 'Sam Placeholder (demo)'];
const branches = ['north', 'south', 'east', 'west'];
const topics = [
  'Weekly volume by branch',
  'Monthly returns summary',
  'Route delivery times',
  'Seasonal product mix',
  'Open orders by age',
  'Stock on hand by week',
  'New account sign-ups',
  'Late delivery reasons',
  'Sample quarterly totals',
  'Branch comparison',
];
const statuses: RequestStatus[] = ['draft', 'in_review', 'awaiting_approval', 'approved', 'rejected'];

function day(offset: number): string {
  const base = new Date(Date.UTC(2026, 10, 2));
  base.setUTCDate(base.getUTCDate() + offset);
  return base.toISOString().slice(0, 10);
}

export const sampleRequests: ReportRequest[] = Array.from({ length: 20 }, (_, i) => {
  const n = i + 1;
  const status = statuses[(i * 3) % statuses.length];
  const requester = people[i % people.length];
  const updatedOn = day(n * 2);
  const history: ReportRequest['history'] = [{ at: day(n * 2 - 3), by: requester, role: 'requester', text: 'Created the request' }];
  if (status !== 'draft') history.push({ at: day(n * 2 - 2), by: requester, role: 'requester', text: 'Submitted the request' });
  if (status === 'awaiting_approval' || status === 'approved' || status === 'rejected') {
    history.push({ at: day(n * 2 - 1), by: 'Riley Sample (demo)', role: 'reviewer', text: 'Checked the request and sent it for approval' });
  }
  if (status === 'approved') history.push({ at: updatedOn, by: 'Morgan Placeholder (demo)', role: 'admin', text: 'Approved the request' });
  if (status === 'rejected') {
    history.push({ at: updatedOn, by: 'Morgan Placeholder (demo)', role: 'admin', text: 'Rejected the request', note: 'Duplicate of another sample request.' });
  }
  return {
    id: `REQ-${String(100 + n)}`,
    title: `${topics[i % topics.length]} (sample ${String(n).padStart(2, '0')})`,
    description: 'Invented request for the demo. It asks for a recurring report with placeholder figures only.',
    requester,
    branch: branches[i % branches.length],
    format: (['table', 'chart', 'both'] as const)[i % 3],
    sections: ['totals', i % 2 ? 'trend' : 'breakdown'],
    neededBy: ['this-week', 'two-weeks', 'this-month', 'no-rush'][i % 4],
    status,
    updatedOn,
    estimatedHours: 2 + ((i * 7) % 11),
    internalNote: i % 3 === 0 ? 'Reuses an existing sample query.' : 'Needs a new sample data view.',
    history,
  };
});
