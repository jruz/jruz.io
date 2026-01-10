import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { compile } from "pug";

export default function pugPlugin() {
  let root = "";

  function compilePug(pugPath) {
    const pugSrc = readFileSync(pugPath, "utf-8");
    return compile(pugSrc, { filename: pugPath, pretty: true })();
  }

  return {
    name: "vite-plugin-pug",
    configResolved(config) {
      root = config.root;
    },
    transformIndexHtml: {
      order: "pre",
      handler() {
        const pugPath = resolve(root, "index.pug");
        if (existsSync(pugPath)) {
          return compilePug(pugPath);
        }
      },
    },
    handleHotUpdate({ file, server }) {
      if (file.endsWith(".pug")) {
        server.ws.send({ type: "full-reload" });
      }
    },
  };
}
