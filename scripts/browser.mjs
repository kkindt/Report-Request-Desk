import { chromium } from 'playwright';

/**
 * Launches Chromium. Set CHROMIUM_PATH to use a browser installed outside
 * Playwright's cache (for example in a container that ships its own).
 */
export function launch() {
  const executablePath = process.env.CHROMIUM_PATH;
  return chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
}
