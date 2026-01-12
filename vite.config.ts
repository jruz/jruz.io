import process from "node:process";
import { defineConfig } from "vite";
import compression from "vite-plugin-compression";
import { glslifyPlugin } from "./plugins/vite-plugin-glslify.ts";
import { pugPlugin } from "./plugins/vite-plugin-pug.ts";
import { revisionPlugin } from "./plugins/vite-plugin-revision.ts";
import { stripCrossoriginPlugin } from "./plugins/vite-plugin-strip-crossorigin.ts";

if (!process.env["PORT"]) {
  throw new Error("PORT is required");
}
const port = Number(process.env["PORT"]);

export default defineConfig({
  root: "src",
  publicDir: "static",
  plugins: [
    revisionPlugin(),
    glslifyPlugin(),
    pugPlugin(),
    stripCrossoriginPlugin(),
    compression({ algorithm: "gzip" }),
    compression({ algorithm: "brotliCompress" }),
  ],
  server: {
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
