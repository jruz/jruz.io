import process from "node:process";
import { defineConfig } from "@playwright/test";

const appHostname = process.env["APP_HOSTNAME"];
if (!appHostname) {
  throw new Error("APP_HOSTNAME is required");
}
const appPort = process.env["APP_PORT"];
if (!appPort) {
  throw new Error("APP_PORT is required");
}
const appUrl = `http://${appHostname}:${appPort}`;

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
  use: {
    baseURL: appUrl,
    actionTimeout: 2_000,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "mobile",
      testIgnore: "**/lighthouse.spec.ts",
      use: {
        browserName: "chromium",
        viewport: { width: 390, height: 844 },
      },
    },
    {
      name: "desktop",
      testIgnore: "**/lighthouse.spec.ts",
      use: {
        browserName: "chromium",
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "lighthouse",
      testMatch: "**/lighthouse.spec.ts",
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
