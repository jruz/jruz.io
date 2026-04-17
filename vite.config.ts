import process from "node:process";
import { defineConfig } from "vite";
import compression from "vite-plugin-compression";
import { glslifyPlugin } from "./plugins/vite-plugin-glslify.ts";
import { inlineCssPlugin } from "./plugins/vite-plugin-inline-css.ts";
import { pugPlugin } from "./plugins/vite-plugin-pug.ts";
import { stripCrossoriginPlugin } from "./plugins/vite-plugin-strip-crossorigin.ts";

const appPort = process.env["APP_PORT"];
if (!appPort) {
  throw new Error("APP_PORT is required");
}
const port = Number(appPort);

export default defineConfig({
  root: "src",
  publicDir: "static",
  plugins: [
    glslifyPlugin(),
    pugPlugin(),
    stripCrossoriginPlugin(),
    inlineCssPlugin(),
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
    sourcemap: true,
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
