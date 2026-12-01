import type { Plugin } from "vite";

export function inlineCssPlugin(): Plugin {
  return {
    apply: "build",
    enforce: "post",
    generateBundle(_options, bundle) {
      const htmlEntry = bundle["index.html"];
      if (htmlEntry?.type !== "asset") {
        return;
      }
      if (typeof htmlEntry.source !== "string") {
        return;
      }

      const linkRegex =
        /<link\s+rel="stylesheet"[^>]+href="([^"]+\.css)"[^>]*>/g;

      htmlEntry.source = htmlEntry.source.replace(
        linkRegex,
        (_linkTag, href: string) => {
          const fileName = href.replace(/^\//, "");
          const cssEntry = bundle[fileName];
          if (
            cssEntry?.type !== "asset" ||
            typeof cssEntry.source !== "string"
          ) {
            return _linkTag;
          }
          return `<style>${cssEntry.source}</style>`;
        },
      );
    },
    name: "vite-plugin-inline-css",
  };
}
