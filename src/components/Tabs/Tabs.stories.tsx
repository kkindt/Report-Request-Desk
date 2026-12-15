import preview from '../../../.storybook/preview';
import { Tabs } from './Tabs';

const meta = preview.meta({
  title: 'Components/Tabs',
  component: Tabs,
  args: {
    label: 'Request information',
    tabs: [
      { id: 'details', label: 'Details', panel: <p>Branch, format and sections for the request.</p> },
      { id: 'history', label: 'History (3)', panel: <p>Who did what, and when.</p> },
      { id: 'files', label: 'Files', panel: <p>No files attached yet. Files appear here after the report is built.</p> },
    ],
  },
});

export const Default = meta.story({});
export const SecondTabSelected = meta.story({ args: { defaultSelectedId: 'history' } });
