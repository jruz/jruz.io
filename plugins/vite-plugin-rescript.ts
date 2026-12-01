import { spawn, spawnSync } from "node:child_process";
import type { Plugin } from "vite";

function buildRescript(): void {
  const { status } = spawnSync("rescript", ["build"], { stdio: "inherit" });
  if (status !== 0) {
    throw new Error(`rescript build failed with status ${String(status)}`);
  }
}

export function rescriptPlugin(): Plugin {
  return {
    buildStart: buildRescript,
    configureServer(server) {
      const watcher = spawn("rescript", ["watch"], { stdio: "inherit" });
      server.httpServer?.once("close", () => watcher.kill());
    },
    name: "vite-plugin-rescript",
  };
}
