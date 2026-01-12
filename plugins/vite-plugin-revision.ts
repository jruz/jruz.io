import process from "node:process";
import type { Plugin } from "vite";

function getRevision(): string | undefined {
  return process.env["CI_COMMIT_SHA"]?.slice(0, 7);
}

export function revisionPlugin(): Plugin {
  return {
    name: "vite-plugin-revision",
    transformIndexHtml: {
      order: "post",
      handler(html) {
        const revision = getRevision();
        if (!revision) return html;
        const meta = `<meta name="revision" content="${revision}">`;
        return html.replace("</head>", `${meta}</head>`);
      },
    },
  };
}
