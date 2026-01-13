import process from "node:process";
import { defineConfig } from "vite";
import compression from "vite-plugin-compression";
import { glslifyPlugin } from "./plugins/vite-plugin-glslify.ts";
import { pugPlugin } from "./plugins/vite-plugin-pug.ts";
import { revisionPlugin } from "./plugins/vite-plugin-revision.ts";
import { stripCrossoriginPlugin } from "./plugins/vite-plugin-strip-crossorigin.ts";

const appUrl = process.env["APP_URL"];
if (!appUrl) {
  throw new Error("APP_URL is required");
}
const port = Number(new URL(appUrl).port);

export default defineConfig({
  root: "src",
  publicDir: "static",
  plugins: [
    revisionPlugin(),
    glslifyPlugin(),
    pugPlugin(),
    stripCrossoriginPlugin(),
    compression({
      algorithm: "gzip",
      filter: /\.(css|html|js|json|mjs|svg|txt|webmanifest|xml)$/i,
      threshold: 0,
    }),
    compression({
      algorithm: "brotliCompress",
      filter: /\.(css|html|js|json|mjs|svg|txt|webmanifest|xml)$/i,
      threshold: 0,
    }),
  ],
  server: {
    port,
  },
  preview: {
    port,
  },
  build: {
    target: "esnext",
    minify: "esbuild",
    cssMinify: "lightningcss",
    outDir: "../dist",
    emptyOutDir: true,
  },
  css: {
    transformer: "lightningcss",
    lightningcss: {
      drafts: {
        customMedia: true,
      },
    },
  },
});
