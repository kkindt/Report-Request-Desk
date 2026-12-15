import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming/create';

// Storybook's own frame in the project's colors: frost-grey sidebar, white
// content, deep teal for selection. Values mirror the light role tokens in
// src/tokens/tokens.css (the manager UI can't read CSS custom properties).
addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'Report Request Desk components',
    // The demo app is served one level up from /storybook/.
    brandUrl: '../',
    brandTarget: '_self',
    colorPrimary: '#0d6466',
    colorSecondary: '#0d6466',
    appBg: '#eef2f5',
    appContentBg: '#ffffff',
    appBorderColor: '#e1e7ec',
    barSelectedColor: '#0d6466',
    fontBase: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  }),
});
