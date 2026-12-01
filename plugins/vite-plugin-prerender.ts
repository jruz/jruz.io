import { resolve } from "node:path";
import { runnerImport } from "vite";
import type { HmrContext, Plugin, ResolvedConfig } from "vite";
import type * as Prerender from "../src/Prerender.gen.ts";

const PRERENDER_MODULE = "Prerender.gen.ts";
const ROOT_ELEMENT = '<div class="page__root" id="root"></div>';

async function renderPage(root: string): Promise<string> {
  const prerenderPath = resolve(root, PRERENDER_MODULE);
  const { module } = await runnerImport<typeof Prerender>(prerenderPath);
  return module.render();
}

function fillRoot(html: string, page: string): string {
  if (!html.includes(ROOT_ELEMENT)) {
    throw new Error(`index.html is missing ${ROOT_ELEMENT}`);
  }
  return html.replace(
    ROOT_ELEMENT,
    `<div class="page__root" id="root">${page}</div>`,
  );
}

function isServerOnlyModule({ file, modules }: HmrContext): boolean {
  return file.endsWith(".res.mjs") && modules.length === 0;
}

export function prerenderPlugin(): Plugin {
  let root = "";

  return {
    configResolved(config: ResolvedConfig) {
      root = config.root;
    },
    handleHotUpdate(context) {
      if (isServerOnlyModule(context)) {
        context.server.ws.send({ type: "full-reload" });
      }
    },
    name: "vite-plugin-prerender",
    transformIndexHtml: {
      async handler(html) {
        const page = await renderPage(root);
        return fillRoot(html, page);
      },
      order: "pre",
    },
  };
}
