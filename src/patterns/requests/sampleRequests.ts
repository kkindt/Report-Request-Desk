import type { ReportRequest, RequestStatus } from './domain';

/**
 * Invented sample data: 20 report requests for a made-up
 * distribution business. Every person, branch, figure and note is fictional
 * and resembles no real company. The demo says so on screen in demo mode.
 */
const people = ['Avery Chen', 'Jordan Ellis', 'Sam Okafor'];
const reviewer = 'Riley Novak';
const admin = 'Morgan Diaz';
const branches = ['north', 'south', 'east', 'west'];

/** One entry per request, in ID order: title, description, internal note. */
const requests: Array<[title: string, description: string, note: string]> = [
  ['Weekly order volume by branch', 'Branch managers need weekly order counts to plan staffing for the following week.', 'Reuses the existing weekly orders query.'],
  ['Monthly returns summary', 'Customer service wants returns by reason each month to find which products cause the most complaints.', 'Returns reasons need cleaning before they group well.'],
  ['On-time delivery by route', 'Dispatch leads want the share of deliveries that arrive in their window, by route, to rebalance busy routes.', 'Needs delivery window data joined to route stops.'],
  ['Product mix by season', 'Purchasing wants to compare which product lines sell in each season before setting next year’s orders.', 'Two years of history is enough for this.'],
  ['Open orders by age', 'Operations wants to see orders that are still open after 3, 7 and 14 days, so old orders get chased.', 'Simple. Can share the open orders view.'],
  ['Stock on hand by week', 'Warehouse supervisors want end-of-week stock levels by product family to spot slow movers.', 'Weekly snapshot table already exists.'],
  ['New customer accounts', 'Sales wants new accounts opened each month by branch, with the first order value.', 'First-order value needs a new calculated field.'],
  ['Late delivery reasons', 'Dispatch wants the top reasons drivers give for late deliveries, by week, to target training.', 'Driver notes are free text; group by the reason code instead.'],
  ['Quarterly sales by branch', 'Finance wants a quarterly sales summary by branch for the board pack, with the change on last year.', 'Reuses the finance summary query.'],
  ['Branch comparison dashboard', 'The operations director wants one page comparing the four branches on orders, deliveries and returns.', 'Large. Three existing views plus a layout.'],
  ['Fuel cost per delivery', 'Fleet wants fuel cost per completed delivery by month, to judge the new route plan.', 'Fuel card data arrives monthly; fine for this.'],
  ['Customer order frequency', 'Account managers want to see how often each customer orders, to find accounts that have gone quiet.', 'Needs a 90-day rolling window.'],
  ['Warehouse pick accuracy', 'Warehouse leads want mis-picks per thousand lines, by shift, to measure the new scanner process.', 'Mis-picks are logged as returns with a code.'],
  ['Credit notes by reason', 'Finance wants credit notes issued each month, grouped by reason, to see which issues cost most.', 'Overlaps with the returns summary; check before building.'],
  ['Driver hours by week', 'Fleet wants weekly driving hours per driver to check against the hours limit.', 'Sensitive. Limit to fleet managers once built.'],
  ['Promotions uplift', 'Marketing wants sales during each promotion compared with the four weeks before it.', 'Promotion dates live in a spreadsheet; import first.'],
  ['Damaged goods on arrival', 'Quality wants a count of items reported damaged on delivery, by product and route.', 'Reuses the returns data with a damage filter.'],
  ['Average order value by branch', 'Sales wants average order value by branch each month to compare pricing changes.', 'Quick. Existing orders view has what is needed.'],
  ['Backorders by supplier', 'Purchasing wants open backorders grouped by supplier, with how long each has waited.', 'Supplier lead times are not in the system yet.'],
  ['Customer complaints trend', 'Customer service wants complaints per thousand orders over the last year, with a monthly trend.', 'Needs complaint and order counts on the same month grain.'],
];

const rejectionNotes = [
  'This overlaps with the monthly returns summary. Add a reason filter to that report instead.',
  'The data this needs is not collected yet. Ask again once supplier lead times are recorded.',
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
    history.push({ at: day(n * 2 - 1), by: reviewer, role: 'reviewer', text: 'Checked the request and sent it for approval' });
  }
  if (status === 'approved') history.push({ at: updatedOn, by: admin, role: 'admin', text: 'Approved the request' });
  if (status === 'rejected') {
    history.push({ at: updatedOn, by: admin, role: 'admin', text: 'Rejected the request', note: rejectionNotes[i % rejectionNotes.length] });
  }
  const [title, description, internalNote] = requests[i];
  return {
    id: `REQ-${String(100 + n)}`,
    title,
    description,
    requester,
    branch: branches[i % branches.length],
    format: (['table', 'chart', 'both'] as const)[i % 3],
    sections: ['totals', i % 2 ? 'trend' : 'breakdown'],
    neededBy: ['this-week', 'two-weeks', 'this-month', 'no-rush'][i % 4],
    status,
    updatedOn,
    estimatedHours: 2 + ((i * 7) % 11),
    internalNote,
    history,
  };
});
