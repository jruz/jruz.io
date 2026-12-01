import type { Plugin } from "vite";

export function stripCrossoriginPlugin(): Plugin {
  return {
    name: "vite-plugin-strip-crossorigin",
    transformIndexHtml: {
      handler(html) {
        return html.replace(/ crossorigin/g, "");
      },
      order: "post",
    },
  };
}
