import { log } from "./log.ts";

const API = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";

type Category = "performance" | "accessibility" | "best-practices" | "seo";

type Metric =
  | "first-contentful-paint"
  | "largest-contentful-paint"
  | "total-blocking-time"
  | "cumulative-layout-shift"
  | "speed-index";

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

type CategoryResult = {
  score: number;
};

type AuditResult = {
  title: string;
  displayValue: string;
  score: number;
};

type LighthouseResponse = {
  lighthouseResult: {
    categories: Record<Category, CategoryResult>;
    audits: Record<Metric, AuditResult>;
  };
};

function isLighthouseResponse(data: unknown): data is LighthouseResponse {
  return (
    typeof data === "object" && data !== null && "lighthouseResult" in data
  );
}

function buildUrl(targetUrl: string, apiKey: string): string {
  const params = [
    `url=${targetUrl}`,
    ...CATEGORIES.map((c) => `category=${c}`),
    "strategy=mobile",
    `key=${apiKey}`,
  ];
  return `${API}?${params.join("&")}`;
}

function toScore(score: number): number {
  return Math.round(score * 100);
}

function printScores(categories: Record<Category, CategoryResult>): void {
  log.info("Scores:");
  CATEGORIES.forEach((name) => {
    const score = toScore(categories[name].score);
    log.info(`  ${name.padEnd(16)} ${score}`);
  });
}

function printMetrics(audits: Record<Metric, AuditResult>): void {
  log.info("Metrics:");
  METRICS.forEach((id) => {
    const audit = audits[id];
    const score = toScore(audit.score);
    log.info(
      `  ${audit.title.padEnd(30)} ${audit.displayValue.padStart(10)}  (${score})`,
    );
  });
}

async function main() {
  const url = process.argv[2];
  if (!url) {
    log.error("Usage: lighthouse-api.ts <url>");
    process.exit(1);
  }

  const apiKey = process.env["LIGHTHOUSE_API_KEY"];
  if (!apiKey) {
    log.error("LIGHTHOUSE_API_KEY is required");
    process.exit(1);
  }

  const requestUrl = buildUrl(url, apiKey);

  log.info(`Running PageSpeed Insights for ${url}`);

  try {
    const res = await fetch(requestUrl);
    if (!res.ok) {
      throw new Error(`API returned ${res.status}: ${res.statusText}`);
    }
    const data: unknown = await res.json();
    if (!isLighthouseResponse(data)) {
      throw new Error("Unexpected API response format");
    }
    const { categories, audits } = data.lighthouseResult;
    printScores(categories);
    printMetrics(audits);
  } catch (err: unknown) {
    const message = String(err);
    log.error(message);
    process.exit(1);
  }
}

await main();
