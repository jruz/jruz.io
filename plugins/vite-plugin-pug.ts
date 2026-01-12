import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { compile } from "pug";
import type { Plugin, ResolvedConfig } from "vite";

export function pugPlugin(): Plugin {
  let root = "";

  function compilePug(pugPath: string): string {
    const pugSrc = readFileSync(pugPath, "utf-8");
    return compile(pugSrc, { filename: pugPath, pretty: true })();
  }

  return {
    name: "vite-plugin-pug",
    configResolved(config: ResolvedConfig) {
      root = config.root;
    },
    transformIndexHtml: {
      order: "pre",
      handler() {
        const pugPath = resolve(root, "index.pug");
        if (!existsSync(pugPath)) {
          return;
        }
        return compilePug(pugPath);
      },
    },
    handleHotUpdate({ file, server }) {
      if (file.endsWith(".pug")) {
        server.ws.send({ type: "full-reload" });
      }
    },
  };
}
