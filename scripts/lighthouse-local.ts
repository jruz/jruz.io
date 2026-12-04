import { chromium } from "@playwright/test";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { log } from "./log.ts";

type Preset = "mobile" | "desktop";

const PRESET_FLAGS: Record<Preset, string[]> = {
  desktop: ["--preset=desktop"],
  mobile: [],
};

const reportPath = (preset: Preset): string =>
  `./lighthouse-results/${preset}.json`;

const run = (command: string, args: string[]): void => {
  const result = spawnSync(command, args, {
    env: { ...process.env, CHROME_PATH: chromium.executablePath() },
    stdio: "inherit",
  });
  if (result.status === 0) {
    return;
  }
  log.error(`${command} exited with ${String(result.status)}`);
  process.exit(1);
};

const audit = (url: string, preset: Preset): void => {
  log.info(`Running lighthouse (${preset}) for ${url}`);
  run("node_modules/.bin/lighthouse", [
    url,
    "--chrome-flags=--headless=new --no-sandbox",
    "--output=json,html",
    `--output-path=${reportPath(preset)}`,
    "--throttling-method=simulate",
    "--no-enable-error-reporting",
    "--quiet",
    ...PRESET_FLAGS[preset],
  ]);
};

const main = (): void => {
  const url = process.argv[2];
  if (!url) {
    log.error("Usage: lighthouse-local.ts <url>");
    process.exit(1);
  }
  if (new URL(url).hostname.endsWith(".dev.mini")) {
    const database = `${homedir()}/.local/share/pki/nssdb`;
    run("mkdir", ["--parents", database]);
    run("certutil", ["-N", "-d", `sql:${database}`, "--empty-password"]);
    run("certutil", [
      "-A",
      "-d",
      `sql:${database}`,
      "-n",
      "Mini Root CA",
      "-t",
      "C,,",
      "-i",
      "/app/mini-ca.crt",
    ]);
  }
  audit(url, "mobile");
  audit(url, "desktop");
};

main();
