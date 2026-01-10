import { defineConfig, devices } from "@playwright/test";

const port = process.env.PORT || 5199;

export default defineConfig({
  testDir: "./playwright",
  testMatch: "*.spec.ts",
  snapshotPathTemplate: "{testDir}/snapshots/{arg}--{projectName}{ext}",
  timeout: 5_000,
  expect: { timeout: 2_000 },
  webServer: {
    command: "npx vite",
    port,
    reuseExistingServer: !process.env.CI,
  },
  use: {
    baseURL: `http://localhost:${port}`,
    actionTimeout: 2_000,
  },
  projects: [
    {
      name: "iphone-13-mini",
      use: {
        ...devices["iPhone 13 Mini"],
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
      use: {
        browserName: "chromium",
        launchOptions: {
          args: ["--remote-debugging-port=9222"],
        },
      },
    },
  ],
});
