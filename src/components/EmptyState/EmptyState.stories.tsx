import preview from '../../../.storybook/preview';
import { Button } from '../Button/Button';
import { EmptyState } from './EmptyState';

const meta = preview.meta({
  title: 'Components/EmptyState',
  component: EmptyState,
  args: { kind: 'empty', title: 'No requests yet', children: <p>Requests you create appear here, with their status and who acts next.</p>, action: <Button variant="primary">Create a request</Button> },
});

export const NothingYet = meta.story({});
export const NoResults = meta.story({
  args: { kind: 'no-results', title: 'No requests match these filters', children: <p>Try a shorter search, or choose a different status.</p>, action: <Button>Clear filters</Button> },
});
export const NoPermission = meta.story({
  args: { kind: 'no-permission', title: 'Your role can’t see any requests', children: <p>Viewers see approved reports only. An Admin can change your access.</p>, action: undefined },
});
export const LoadError = meta.story({
  args: { kind: 'error', title: 'The requests didn’t load', children: <p>Check your connection, then try again.</p>, action: <Button>Try again</Button> },
});
