import { expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("lighthouse report summarizes weighted agentic audits and diagnostics", () => {
  const temp = tmpdir();
  const prefix = join(temp, "lighthouse-report-");
  const dir = mkdtempSync(prefix);
  try {
    const metric = {
      displayValue: "1.2 s",
      score: 0.75,
      scoreDisplayMode: "numeric",
      title: "Paint",
    };
    const ids = [
      "first-contentful-paint",
      "largest-contentful-paint",
      "total-blocking-time",
      "cumulative-layout-shift",
      "speed-index",
    ];
    const metricEntries = ids.map((id): [string, typeof metric] => [
      id,
      metric,
    ]);
    const metrics = Object.fromEntries(metricEntries);
    const report = {
      audits: {
        ...metrics,
        failure: {
          ...metric,
          metricSavings: { LCP: 150.4 },
          title: "Slow resource",
        },
        pass: { ...metric, score: 1 },
        skip: { ...metric, score: 0 },
        unscored: { ...metric, score: null },
      },
      categories: {
        accessibility: { score: 1 },
        "agentic-browsing": {
          auditRefs: [
            { id: "pass", weight: 1 },
            { id: "skip", weight: 0 },
            { id: "unscored", weight: 1 },
          ],
        },
        "best-practices": { score: 0.8 },
        performance: { score: 0.92 },
        seo: { score: null },
      },
    };
    const resultsDir = join(dir, "lighthouse-results");
    mkdirSync(resultsDir);
    const mobilePath = join(resultsDir, "mobile.report.json");
    const desktopPath = join(resultsDir, "desktop.report.json");
    const script = join(import.meta.dir, "lighthouse-report.ts");
    const json = JSON.stringify(report);
    writeFileSync(mobilePath, json);
    writeFileSync(desktopPath, json);
    const result = Bun.spawnSync([process.execPath, script], { cwd: dir });
    const output = result.stdout.toString();
    expect(result.exitCode).toBe(0);
    expect(output).toContain("agentic-browsing │ 1/1");
    expect(output).toContain("Slow resource — 1.2 s");
    expect(output).toContain("LCP=150ms");
    expect(output).toContain("lighthouse-results/mobile.report.html");
    expect(output).toContain("lighthouse-results/desktop.report.html");
    const errorReport = {
      ...report,
      runtimeError: { code: "FAILED", message: "Page failed" },
    };
    const errorJson = JSON.stringify(errorReport);
    writeFileSync(mobilePath, errorJson);
    const failed = Bun.spawnSync([process.execPath, script], { cwd: dir });
    expect(failed.exitCode).not.toBe(0);
    const errorOutput = failed.stderr.toString();
    expect(errorOutput).toContain("FAILED: Page failed");
  } finally {
    rmSync(dir, { force: true, recursive: true });
  }
});
