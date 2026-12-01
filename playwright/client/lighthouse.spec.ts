import { test } from "../fixtures";
import { playAudit } from "playwright-lighthouse";

const thresholds = {
  accessibility: 100,
  "best-practices": 90,
  performance: 90,
  seo: 90,
};

test.describe("lighthouse", () => {
  test("meets performance thresholds", async ({ page }, testInfo) => {
    await page.goto("/");

    await playAudit({
      page,
      port: 9222,
      reports: {
        directory: "test-results/lighthouse-report",
        formats: { html: true },
        name: `lighthouse-${testInfo.project.name}`,
      },
      thresholds,
    });
  });
});
