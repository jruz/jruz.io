import process from "node:process";
import { defineConfig } from "vite";
import compression from "vite-plugin-compression";
import { glslifyPlugin } from "./plugins/vite-plugin-glslify.ts";
import { inlineCssPlugin } from "./plugins/vite-plugin-inline-css.ts";
import { pugPlugin } from "./plugins/vite-plugin-pug.ts";
import { stripCrossoriginPlugin } from "./plugins/vite-plugin-strip-crossorigin.ts";

const serveOptions = () => {
  const appPort = process.env["APP_PORT"];
  if (!appPort) {
    throw new Error("APP_PORT is required");
  }
  const options = {
    allowedHosts: ["minisforum"],
    host: "0.0.0.0",
    port: Number(appPort),
  };
  return { preview: options, server: options };
};

export default defineConfig(({ command }) => ({
  ...(command === "serve" ? serveOptions() : {}),
  build: {
    cssMinify: "lightningcss",
    emptyOutDir: true,
    minify: "esbuild",
    outDir: "../dist",
    sourcemap: true,
    target: "esnext",
  },
  css: {
    lightningcss: {
      drafts: {
        customMedia: true,
      },
    },
    transformer: "lightningcss",
  },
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
  publicDir: "static",
  root: "src",
}));
