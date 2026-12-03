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
  expect: {
    timeout: 2_000,
    toHaveScreenshot: {
      maxDiffPixels: 0,
      stylePath: "./playwright/screenshot.css",
      threshold: 0,
    },
  },
  forbidOnly: true,
  fullyParallel: true,
  projects: [
    {
      name: "server",
      testMatch: "**/server/**/*.spec.ts",
    },
    {
      name: "mobile-small",
      testIgnore: "**/lighthouse.spec.ts",
      testMatch: "**/client/**/*.spec.ts",
      use: {
        browserName: "chromium",
        viewport: { height: 844, width: 390 },
      },
    },
    {
      name: "mobile-large",
      testIgnore: "**/lighthouse.spec.ts",
      testMatch: "**/client/**/*.spec.ts",
      use: {
        browserName: "chromium",
        viewport: { height: 932, width: 430 },
      },
    },
    {
      name: "desktop-small",
      testIgnore: "**/lighthouse.spec.ts",
      testMatch: "**/client/**/*.spec.ts",
      use: {
        browserName: "chromium",
        viewport: { height: 1080, width: 1920 },
      },
    },
    {
      name: "desktop-large",
      testIgnore: "**/lighthouse.spec.ts",
      testMatch: "**/client/**/*.spec.ts",
      use: {
        browserName: "chromium",
        viewport: { height: 1440, width: 2560 },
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
  reporter: "list",
  retries: 0,
  snapshotPathTemplate: "{testDir}/screenshots/{arg}--{projectName}{ext}",
  testDir: "./playwright",
  testMatch: "**/*.spec.ts",
  timeout: 5_000,
  use: {
    actionTimeout: 2_000,
    baseURL: appUrl,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
});
