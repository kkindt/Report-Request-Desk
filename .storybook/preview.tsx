import { definePreview } from '@storybook/react-vite';
import addonDocs from '@storybook/addon-docs';
import addonA11y from '@storybook/addon-a11y';
import { useEffect } from 'react';
import '../src/tokens/base.css';
import { prepareAnnouncer } from '../src/lib/announce';

prepareAnnouncer();

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  globalTypes: {
    theme: {
      description: 'Color theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  decorators: [
    (Story, context) => {
      const theme = context.globals.theme === 'dark' ? 'dark' : 'light';
      useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
      }, [theme]);
      // Each story sits on its theme's page color, so dark stories stay readable inside the light docs pages.
      return (
        <div style={{ background: 'var(--page)', color: 'var(--text)', padding: '1rem', borderRadius: 4 }}>
          <Story />
        </div>
      );
    },
  ],
  parameters: {
    layout: 'padded',
    controls: { expanded: true },
    a11y: {
      // Fail the story test run on any violation, not just report it.
      test: 'error',
      options: {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
      },
    },
    viewport: {
      options: {
        small: { name: 'Small phone, 320px', styles: { width: '320px', height: '640px' } },
        phone: { name: 'Phone, 390px', styles: { width: '390px', height: '844px' } },
        tablet: { name: 'Tablet, 768px', styles: { width: '768px', height: '1024px' } },
        desktop: { name: 'Desktop, 1280px', styles: { width: '1280px', height: '900px' } },
      },
    },
    options: {
      storySort: {
        order: ['Introduction', 'Docs', ['Foundations', 'Accessibility statement', 'Decisions log'], 'Components', 'Patterns', 'Demo'],
      },
    },
  },
});
