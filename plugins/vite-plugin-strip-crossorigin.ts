import type { Plugin } from "vite";

export function stripCrossoriginPlugin(): Plugin {
  return {
    name: "vite-plugin-strip-crossorigin",
    transformIndexHtml: {
      order: "post",
      handler(html) {
        return html.replace(/ crossorigin/g, "");
      },
    },
  };
}
