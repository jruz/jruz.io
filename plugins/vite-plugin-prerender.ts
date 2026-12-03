import { resolve } from "node:path";
import { runnerImport } from "vite";
import type { HmrContext, Plugin, ResolvedConfig } from "vite";
import type * as Prerender from "../src/Prerender.gen.ts";

async function renderPage(root: string): Promise<string> {
  const prerenderPath = resolve(root, "Prerender.gen.ts");
  const { module } = await runnerImport<typeof Prerender>(prerenderPath);
  return module.render();
}

function isRescriptModule({ file }: HmrContext): boolean {
  return file.endsWith(".res.mjs");
}

export function prerenderPlugin(): Plugin {
  let root = "";
  let building = false;

  return {
    configResolved(config: ResolvedConfig) {
      root = config.root;
      building = config.command === "build";
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const path = request.url?.split("?")[0];
        if (
          (request.method !== "GET" && request.method !== "HEAD") ||
          (path !== "/" && path !== "/index.html")
        ) {
          next();
          return;
        }
        const onError = next;
        renderPage(root)
          .then((html) =>
            server.transformIndexHtml(path, html, request.originalUrl),
          )
          .then((html) => {
            response.setHeader("Content-Type", "text/html; charset=utf-8");
            response.setHeader("Cache-Control", "no-store");
            response.end(request.method === "HEAD" ? undefined : html);
          })
          .catch(onError);
      });
    },
    enforce: "pre",
    handleHotUpdate(context) {
      if (isRescriptModule(context)) {
        context.server.ws.send({ type: "full-reload" });
      }
    },
    load(id) {
      if (building && id === resolve(root, "index.html")) {
        return renderPage(root);
      }
      return null;
    },
    name: "vite-plugin-prerender",
    resolveId(source) {
      if (building && source === resolve(root, "index.html")) {
        return source;
      }
      return null;
    },
  };
}
