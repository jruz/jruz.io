import process from "node:process";
import type { HtmlTagDescriptor, Plugin } from "vite";

function revisionTags(): HtmlTagDescriptor[] {
  const revision = process.env["REVISION"];
  if (!revision) {
    return [];
  }
  return [
    {
      attrs: { content: revision, name: "revision" },
      injectTo: "head",
      tag: "meta",
    },
  ];
}

export function revisionPlugin(): Plugin {
  return {
    name: "vite-plugin-revision",
    transformIndexHtml: revisionTags,
  };
}
