import process from "node:process";
import { defineConfig } from "@playwright/test";

const appUrl = process.env["APP_URL"];
if (!appUrl) {
  throw new Error("APP_URL is required");
}

export default defineConfig({
  testDir: "./playwright",
  testMatch: "**/*.spec.ts",
  snapshotPathTemplate: "{testDir}/screenshots/{arg}--{projectName}{ext}",
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  workers: 1,
  reporter: "list",
  timeout: 5_000,
  expect: {
    timeout: 2_000,
    toHaveScreenshot: { maxDiffPixelRatio: 0.01 },
  },
  webServer: {
    command: "pnpm vite build && pnpm vite preview",
    url: appUrl,
    reuseExistingServer: false,
    stdout: "pipe",
    stderr: "pipe",
  },
  use: {
    baseURL: appUrl,
    actionTimeout: 2_000,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "mobile",
      use: {
        browserName: "chromium",
        viewport: { width: 390, height: 844 },
      },
    },
    {
      name: "desktop",
      use: {
        browserName: "chromium",
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "lighthouse",
      timeout: 60_000,
      use: {
        browserName: "chromium",
        launchOptions: {
          args: ["--remote-debugging-port=9222"],
        },
      },
    },
  ],
});
