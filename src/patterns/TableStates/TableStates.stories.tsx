import { fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { Button } from '../../components/Button/Button';
import { visibleRequests } from '../requests/domain';
import { sampleRequests } from '../requests/sampleRequests';
import { RequestTable } from './RequestTable';

const adminRows = visibleRequests({ role: 'admin', name: 'Morgan Placeholder (demo)' }, sampleRequests);

const meta = preview.meta({
  title: 'Patterns/Table states',
  component: RequestTable,
  args: { requests: adminRows, onOpen: fn(), onRetry: fn(), onClearFilters: fn() },
});

export const Ready = meta.story({});
export const Loading = meta.story({ args: { state: 'loading' } });
export const LoadError = meta.story({ name: 'Error', args: { state: 'error' } });
export const NothingYet = meta.story({ args: { requests: [], emptyAction: <Button variant="primary">Create a request</Button> } });
export const NoResults = meta.story({ args: { requests: [], filtered: true } });
export const NoPermission = meta.story({ args: { requests: [], noAccess: true } });
