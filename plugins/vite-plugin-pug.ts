import { existsSync, readFileSync } from "node:fs";
import process from "node:process";
import { resolve } from "node:path";
import { compile } from "pug";
import type { Plugin, ResolvedConfig } from "vite";

export function pugPlugin(): Plugin {
  let root = "";

  function compilePug(pugPath: string): string {
    try {
      const pugSrc = readFileSync(pugPath, "utf-8");
      const locals = { revision: process.env["REVISION"] };
      return compile(pugSrc, { filename: pugPath, pretty: true })(locals);
    } catch (error) {
      throw new Error(`Failed to compile pug template: ${pugPath}`, {
        cause: error,
      });
    }
  }

  return {
    configResolved(config: ResolvedConfig) {
      root = config.root;
    },
    handleHotUpdate({ file, server }) {
      if (file.endsWith(".pug")) {
        server.ws.send({ type: "full-reload" });
      }
    },
    name: "vite-plugin-pug",
    transformIndexHtml: {
      handler() {
        const pugPath = resolve(root, "index.pug");
        return existsSync(pugPath) ? compilePug(pugPath) : undefined;
      },
      order: "pre",
    },
  };
}
