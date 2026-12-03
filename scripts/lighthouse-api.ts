import { mkdir, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { z } from "zod";
import { log } from "./log.ts";

const API = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";
type Strategy = "mobile" | "desktop";
const CATEGORIES = ["performance", "accessibility", "best-practices", "seo"];
const METRICS = [
  "first-contentful-paint",
  "largest-contentful-paint",
  "total-blocking-time",
  "cumulative-layout-shift",
  "speed-index",
];

const AuditSchema = z
  .object({
    description: z.string().optional(),
    details: z
      .object({
        overallSavingsBytes: z.number().optional(),
        overallSavingsMs: z.number().optional(),
      })
      .optional(),
    displayValue: z.string().optional(),
    errorMessage: z.string().optional(),
    score: z.number().nullable(),
    scoreDisplayMode: z.string(),
    title: z.string(),
  })
  .readonly();

const CategorySchema = z.object({ score: z.number().nullable() }).readonly();
const RuntimeErrorSchema = z.object({ message: z.string() }).readonly();
const KeySchema = z.string();
const AuditMapSchema = z.record(KeySchema, AuditSchema);
const CategoryMapSchema = z.record(KeySchema, CategorySchema);
const LighthouseResultSchema = z
  .object({
    audits: AuditMapSchema,
    categories: CategoryMapSchema,
    runtimeError: RuntimeErrorSchema.optional(),
  })
  .readonly();
const ResponseSchema = z
  .object({ lighthouseResult: LighthouseResultSchema })
  .readonly();
const StatusResultSchema = z
  .object({ runtimeError: RuntimeErrorSchema.optional() })
  .readonly();
const StatusSchema = z
  .object({ lighthouseResult: StatusResultSchema })
  .readonly();

type Audit = z.infer<typeof AuditSchema>;

function score(value: number | null): string {
  if (value === null) return "N/A";
  const rounded = Math.round(value * 100);
  return String(rounded);
}

function printAudit(id: string, audit: Audit): void {
  const display =
    audit.displayValue === undefined ? "" : ` — ${audit.displayValue}`;
  log.info(`  ${audit.title} [${id}] (${score(audit.score)})${display}`);
  if (audit.description !== undefined) log.info(`    ${audit.description}`);
  if (audit.details?.overallSavingsMs !== undefined) {
    log.info(
      `    Potential time savings: ${Math.round(audit.details.overallSavingsMs)} ms`,
    );
  }
  if (audit.details?.overallSavingsBytes !== undefined) {
    log.info(
      `    Potential transfer savings: ${Math.round(audit.details.overallSavingsBytes / 1024)} KiB`,
    );
  }
  if (audit.errorMessage !== undefined)
    log.info(`    Error: ${audit.errorMessage}`);
}

async function audit(
  url: string,
  apiKey: string,
  strategy: Strategy,
): Promise<void> {
  const report = `./lighthouse-results/pagespeed-${strategy}.json`;
  const requestUrl = new URL(API);
  requestUrl.searchParams.set("url", url);
  CATEGORIES.forEach((category) => {
    requestUrl.searchParams.append("category", category);
  });
  requestUrl.searchParams.set("strategy", strategy);
  requestUrl.searchParams.set("key", apiKey);
  log.info(`Running PageSpeed Insights (${strategy}) for ${url}`);

  const response = await fetch(requestUrl);
  if (!response.ok)
    throw new Error(`API returned ${response.status}: ${response.statusText}`);
  const data: unknown = await response.json();
  await mkdir("./lighthouse-results", { recursive: true });
  const serialized = JSON.stringify(data, null, 2);
  const redacted = serialized.replaceAll(apiKey, "[redacted]");
  await writeFile(report, redacted);
  log.info(`Full response: ${report}`);

  const status = StatusSchema.parse(data);
  if (status.lighthouseResult.runtimeError !== undefined) {
    throw new Error(
      `Lighthouse error: ${status.lighthouseResult.runtimeError.message}`,
    );
  }
  const { lighthouseResult } = ResponseSchema.parse(data);
  const { categories, audits } = lighthouseResult;
  log.info("Scores:");
  CATEGORIES.forEach((name) => {
    const category = categories[name];
    if (category === undefined) throw new Error(`Missing category: ${name}`);
    log.info(`  ${name.padEnd(16)} ${score(category.score)}`);
  });
  log.info("Metrics:");
  METRICS.forEach((id) => {
    const audit = audits[id];
    if (audit === undefined) throw new Error(`Missing metric: ${id}`);
    const display =
      audit.displayValue === undefined ? "N/A" : audit.displayValue;
    log.info(
      `  ${audit.title.padEnd(30)} ${display.padStart(10)}  (${score(audit.score)})`,
    );
  });
  log.info("Failed audits (lowest scores first):");
  const failed = Object.entries(audits)
    .filter(
      ([, audit]) =>
        audit.score !== null &&
        audit.score < 0.9 &&
        (audit.scoreDisplayMode === "numeric" ||
          audit.scoreDisplayMode === "binary"),
    )
    .sort(([, a], [, b]) => Number(a.score) - Number(b.score));
  if (failed.length === 0) log.info("  None");
  failed.forEach(([id, audit]) => {
    printAudit(id, audit);
  });
  const errors = Object.entries(audits).filter(
    ([, audit]) => audit.scoreDisplayMode === "error",
  );
  if (errors.length > 0) {
    log.info("Audit errors:");
    errors.forEach(([id, audit]) => {
      printAudit(id, audit);
    });
  }
}

async function main(): Promise<void> {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { desktop: { type: "boolean" }, mobile: { type: "boolean" } },
  });
  if (positionals.length > 1 || (values.mobile && values.desktop)) {
    throw new Error("Usage: lighthouse-api.ts [url] [--mobile | --desktop]");
  }
  const url =
    positionals[0] === undefined ? "https://jruz.dev" : positionals[0];
  const apiKey = process.env["LIGHTHOUSE_API_KEY"];
  if (!apiKey) throw new Error("LIGHTHOUSE_API_KEY is required");

  if (!values.desktop) await audit(url, apiKey, "mobile");
  if (!values.mobile) await audit(url, apiKey, "desktop");
}

try {
  await main();
} catch (error: unknown) {
  const message = String(error);
  log.error(message);
  process.exitCode = 1;
}
