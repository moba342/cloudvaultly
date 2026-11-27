import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";

// Playwright supplies FORCE_COLOR to workers. Keep only one color policy so
// Node does not warn about conflicting NO_COLOR/FORCE_COLOR settings.
if (process.env.NO_COLOR !== undefined) {
  process.env.FORCE_COLOR = "0";
  delete process.env.NO_COLOR;
}

const port = process.env.PLAYWRIGHT_TEST_PORT || "4178";
const executablePath =
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ||
  (existsSync("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
    ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    : undefined);

export default defineConfig({
  testDir: "./tests/browser",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  workers: 1,
  fullyParallel: false,
  reporter: "list",
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    viewport: { width: 1440, height: 900 },
    headless: true,
    launchOptions: { executablePath },
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: `npm run start -- --listen tcp://127.0.0.1:${port} --no-port-switching`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
