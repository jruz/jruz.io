import { readFileSync } from "node:fs";
import { styleText } from "node:util";
import { formatTable } from "./lib/table.ts";

const pc = {
  bold: (text: string): string => styleText("bold", text),
  dim: (text: string): string => styleText("dim", text),
  green: (text: string): string => styleText("green", text),
  red: (text: string): string => styleText("red", text),
  yellow: (text: string): string => styleText("yellow", text),
};

type Category = "performance" | "accessibility" | "best-practices" | "seo";

type Metric =
  | "first-contentful-paint"
  | "largest-contentful-paint"
  | "total-blocking-time"
  | "cumulative-layout-shift"
  | "speed-index";

type RawAudit = {
  title: string;
  displayValue?: string;
  score: number | null;
  scoreDisplayMode: string;
  metricSavings?: Record<string, number>;
  details?: { items?: Record<string, unknown>[] };
};

type RawReport = {
  categories: Record<Category, { score: number | null }> & {
    "agentic-browsing": { auditRefs: { id: string; weight: number }[] };
  };
  audits: Record<string, RawAudit>;
  runtimeError?: { code: string; message: string };
};

type MetricEntry = {
  id: Metric;
  title: string;
  value: string | undefined;
  score: number;
};

type AuditIssue = {
  title: string;
  value: string | undefined;
  savings: Record<string, number> | undefined;
};

type ThreadWork = { label: string; durationMs: number };

type UnusedJs = { url: string; wastedBytes: number; wastedPercent: number };

type Report = {
  scores: Record<Category, number>;
  agentic: string;
  metrics: MetricEntry[];
  failingAudits: AuditIssue[];
  mainThread: ThreadWork[];
  longTasksCount: number;
  unusedJs: UnusedJs[];
};

const CATEGORIES: Category[] = [
  "performance",
  "accessibility",
  "best-practices",
  "seo",
];

const METRICS: Metric[] = [
  "first-contentful-paint",
  "largest-contentful-paint",
  "total-blocking-time",
  "cumulative-layout-shift",
  "speed-index",
];

function isRawReport(data: unknown): data is RawReport {
  return typeof data === "object" && data !== null && "categories" in data;
}

function readFile(path: string): string {
  try {
    return readFileSync(path, "utf8");
  } catch (err: unknown) {
    throw new Error(`Failed to read ${path}`, { cause: err });
  }
}

function parseJson(text: string, path: string): unknown {
  try {
    return JSON.parse(text);
  } catch (err: unknown) {
    throw new Error(`Failed to parse JSON ${path}`, { cause: err });
  }
}

function readReport(path: string): RawReport {
  const text = readFile(path);
  const data = parseJson(text, path);
  if (!isRawReport(data)) {
    throw new Error(`Invalid lighthouse JSON: ${path}`);
  }
  if (data.runtimeError) {
    throw new Error(`${data.runtimeError.code}: ${data.runtimeError.message}`);
  }
  return data;
}

function toScore(raw: number | null): number {
  if (raw === null) return 0;
  return Math.round(raw * 100);
}

function parseScores(raw: RawReport): Record<Category, number> {
  return {
    accessibility: toScore(raw.categories.accessibility.score),
    "best-practices": toScore(raw.categories["best-practices"].score),
    performance: toScore(raw.categories.performance.score),
    seo: toScore(raw.categories.seo.score),
  };
}

function toMetricEntry(raw: RawReport, id: Metric): MetricEntry {
  const audit = raw.audits[id];
  if (!audit) throw new Error(`Missing metric audit: ${id}`);
  return {
    id,
    score: toScore(audit.score),
    title: audit.title,
    value: audit.displayValue,
  };
}

function parseMetrics(raw: RawReport): MetricEntry[] {
  return METRICS.map((id) => toMetricEntry(raw, id));
}

function isActionable(audit: RawAudit): boolean {
  if (audit.score === null) return false;
  if (audit.score >= 0.9) return false;
  const mode = audit.scoreDisplayMode;
  return (
    mode !== "informative" && mode !== "notApplicable" && mode !== "manual"
  );
}

function toAuditIssue(audit: RawAudit): AuditIssue {
  return {
    savings: audit.metricSavings,
    title: audit.title,
    value: audit.displayValue,
  };
}

function parseFailingAudits(raw: RawReport): AuditIssue[] {
  return Object.values(raw.audits).filter(isActionable).map(toAuditIssue);
}

function toThreadWork(item: Record<string, unknown>): ThreadWork {
  return {
    durationMs: Number(item["duration"]),
    label: String(item["groupLabel"]),
  };
}

function parseMainThread(raw: RawReport): ThreadWork[] {
  const items = raw.audits["mainthread-work-breakdown"]?.details?.items;
  if (!items) return [];
  return items.map(toThreadWork);
}

function parseLongTasksCount(raw: RawReport): number {
  const items = raw.audits["long-tasks"]?.details?.items;
  if (!items) return 0;
  return items.length;
}

function toUnusedJs(item: Record<string, unknown>): UnusedJs {
  return {
    url: String(item["url"]),
    wastedBytes: Number(item["wastedBytes"]),
    wastedPercent: Number(item["wastedPercent"]),
  };
}

function parseUnusedJs(raw: RawReport): UnusedJs[] {
  const items = raw.audits["unused-javascript"]?.details?.items;
  if (!items) return [];
  return items.map(toUnusedJs);
}

function parseAgentic(raw: RawReport): string {
  const refs = raw.categories["agentic-browsing"].auditRefs.filter(
    (ref) => ref.weight > 0,
  );
  const scores = refs
    .map((ref) => {
      const audit = raw.audits[ref.id];
      if (!audit) throw new Error(`Missing agentic audit: ${ref.id}`);
      return audit.score;
    })
    .filter((score) => score !== null);
  return `${scores.filter((score) => score >= 0.9).length}/${scores.length}`;
}

function parseReport(raw: RawReport): Report {
  return {
    agentic: parseAgentic(raw),
    failingAudits: parseFailingAudits(raw),
    longTasksCount: parseLongTasksCount(raw),
    mainThread: parseMainThread(raw),
    metrics: parseMetrics(raw),
    scores: parseScores(raw),
    unusedJs: parseUnusedJs(raw),
  };
}

function colorScore(score: number): string {
  const text = String(score);
  if (score >= 95) return pc.green(text);
  if (score >= 80) return pc.yellow(text);
  return pc.red(text);
}

function scoreRow(
  c: Category,
  mobile: Report,
  desktop: Report,
): [string, string, string] {
  return [c, colorScore(mobile.scores[c]), colorScore(desktop.scores[c])];
}

function renderScores(mobile: Report, desktop: Report): string {
  const rows = CATEGORIES.map((c) => scoreRow(c, mobile, desktop));
  return formatTable(
    ["Category", "Mobile", "Desktop"],
    [...rows, ["agentic-browsing", mobile.agentic, desktop.agentic]],
  );
}

function findMetric(report: Report, id: Metric): MetricEntry {
  const entry = report.metrics.find((m) => m.id === id);
  if (!entry) throw new Error(`Missing metric: ${id}`);
  return entry;
}

function formatMetricCell(entry: MetricEntry): string {
  const score = colorScore(entry.score);
  if (entry.value === undefined) return `— (${score})`;
  return `${entry.value} (${score})`;
}

function metricRow(
  id: Metric,
  mobile: Report,
  desktop: Report,
): [string, string, string] {
  const m = findMetric(mobile, id);
  const d = findMetric(desktop, id);
  return [m.title, formatMetricCell(m), formatMetricCell(d)];
}

function renderMetrics(mobile: Report, desktop: Report): string {
  const rows = METRICS.map((id) => metricRow(id, mobile, desktop));
  return formatTable(["Metric", "Mobile", "Desktop"], rows);
}

function formatSavings(savings: Record<string, number> | undefined): string {
  if (!savings) return "";
  const entries = Object.entries(savings).filter(([, v]) => v > 0);
  if (entries.length === 0) return "";
  const parts = entries.map(([k, v]) => `${k}=${Math.round(v)}ms`);
  const joined = parts.join(", ");
  return pc.dim(` [${joined}]`);
}

function formatAuditLine(a: AuditIssue): string {
  const mark = pc.red("✗");
  const value = a.value ? ` — ${a.value}` : "";
  const savings = formatSavings(a.savings);
  return `  ${mark} ${a.title}${value}${savings}`;
}

function renderFailingAudits(audits: AuditIssue[]): string[] {
  if (audits.length === 0) return [];
  const header = pc.bold("Failing Audits (mobile):");
  const lines = audits.map(formatAuditLine);
  return [header, ...lines];
}

function formatThreadLine(t: ThreadWork): string {
  const secs = (t.durationMs / 1000).toFixed(1);
  const label = t.label.padEnd(30);
  return `  ${label} ${secs}s`;
}

function renderMainThread(items: ThreadWork[]): string[] {
  if (items.length === 0) return [];
  const sorted = [...items].sort((a, b) => b.durationMs - a.durationMs);
  const header = pc.bold("Main Thread Breakdown (mobile):");
  const lines = sorted.map(formatThreadLine);
  return ["", header, ...lines];
}

function renderLongTasks(count: number): string[] {
  if (count === 0) return [];
  const label = pc.bold("Long Tasks (mobile):");
  return ["", `${label} ${count}`];
}

function formatUnusedJsLine(u: UnusedJs): string {
  const kib = Math.round(u.wastedBytes / 1024);
  const pct = Math.round(u.wastedPercent);
  return `  ${u.url} — ${kib} KiB (${pct}%)`;
}

function renderUnusedJs(items: UnusedJs[]): string[] {
  if (items.length === 0) return [];
  const header = pc.bold("Unused JavaScript (mobile):");
  const lines = items.map(formatUnusedJsLine);
  return ["", header, ...lines];
}

function renderActionable(report: Report): string {
  const lines = [
    ...renderFailingAudits(report.failingAudits),
    ...renderMainThread(report.mainThread),
    ...renderLongTasks(report.longTasksCount),
    ...renderUnusedJs(report.unusedJs),
  ];
  return lines.join("\n");
}

type Paths = { mobileJson: string; desktopJson: string };

const PATHS: Paths = {
  desktopJson: "lighthouse-results/desktop.report.json",
  mobileJson: "lighthouse-results/mobile.report.json",
};

function toHtmlPath(jsonPath: string): string {
  return jsonPath.replace(/\.json$/, ".html");
}

function renderReports(paths: Paths): string {
  const mobileHtml = toHtmlPath(paths.mobileJson);
  const desktopHtml = toHtmlPath(paths.desktopJson);
  const header = pc.bold("Reports:");
  const lines = [
    `  ${mobileHtml}`,
    `  ${desktopHtml}`,
    pc.dim(`  ${paths.mobileJson}`),
    pc.dim(`  ${paths.desktopJson}`),
  ];
  return ["", header, ...lines].join("\n");
}

function render(mobile: Report, desktop: Report, paths: Paths): string {
  const scoresHeader = pc.bold("Scores");
  const metricsHeader = pc.bold("Metrics");
  const scoresTable = renderScores(mobile, desktop);
  const metricsTable = renderMetrics(mobile, desktop);
  const actionable = renderActionable(mobile);
  const reports = renderReports(paths);
  return [
    scoresHeader,
    scoresTable,
    "",
    metricsHeader,
    metricsTable,
    "",
    actionable,
    reports,
  ].join("\n");
}

function main(): void {
  try {
    const mobileRaw = readReport(PATHS.mobileJson);
    const desktopRaw = readReport(PATHS.desktopJson);
    const mobile = parseReport(mobileRaw);
    const desktop = parseReport(desktopRaw);
    const output = render(mobile, desktop, PATHS);
    console.log(output);
  } catch (err: unknown) {
    const message = String(err);
    const colored = pc.red(`Error: ${message}`);
    console.error(colored);
    process.exit(1);
  }
}

main();
