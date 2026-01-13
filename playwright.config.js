import process from "node:process";
import { defineConfig, devices } from "@playwright/test";

const appUrl = process.env.APP_URL;
if (!appUrl) {
  throw new Error("APP_URL is required");
}

export default defineConfig({
  testDir: "./playwright",
  testMatch: "*.spec.ts",
  snapshotPathTemplate: "{testDir}/snapshots/{arg}--{projectName}{ext}",
  timeout: 5000,
  expect: { timeout: 2000, toHaveScreenshot: { maxDiffPixelRatio: 0.01 } },
  webServer: {
    command: "just preview",
    url: appUrl,
    reuseExistingServer: !process.env.CI,
    stdout: "pipe",
    stderr: "pipe",
  },
  use: {
    baseURL: appUrl,
    actionTimeout: 2000,
  },
  projects: [
    {
      name: "iphone-13-mini",
      use: {
        ...devices["iPhone 13 Mini"],
        ...(process.env.CI && { browserName: "chromium" }),
      },
    },
    {
      name: "macbook-air-m1",
      use: {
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
