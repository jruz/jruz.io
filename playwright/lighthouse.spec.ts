import { test } from "@playwright/test";
import { playAudit } from "playwright-lighthouse";

const thresholds = {
  performance: 90,
  accessibility: 100,
  "best-practices": 90,
  seo: 90,
};

test.describe("lighthouse", () => {
  test.setTimeout(60_000);
  test.skip(({ browserName }) => browserName !== "chromium", "Chromium only");

  test("meets performance thresholds", async ({ page }, testInfo) => {
    await page.goto("/");

    await playAudit({
      page,
      thresholds,
      port: 9222,
      reports: {
        formats: { html: true },
        directory: "playwright/lighthouse-report",
        name: `lighthouse-${testInfo.project.name}`,
      },
    });
  });
});
