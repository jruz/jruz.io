import process from "node:process";
import { defineConfig } from "vite";
import compression from "vite-plugin-compression";
import { glslifyPlugin } from "./plugins/vite-plugin-glslify.ts";
import { inlineCssPlugin } from "./plugins/vite-plugin-inline-css.ts";
import { prerenderPlugin } from "./plugins/vite-plugin-prerender.ts";
import { profileMarkdownPlugin } from "./plugins/vite-plugin-profile-markdown.ts";
import { rescriptPlugin } from "./plugins/vite-plugin-rescript.ts";
import { revisionPlugin } from "./plugins/vite-plugin-revision.ts";
import { stripCrossoriginPlugin } from "./plugins/vite-plugin-strip-crossorigin.ts";

const serveOptions = () => {
  const appPort = process.env["APP_PORT"];
  if (!appPort) {
    throw new Error("APP_PORT is required");
  }
  const options = {
    allowedHosts: [".dev.mini"],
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
    manifest: "asset-manifest.json",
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
    rescriptPlugin(),
    glslifyPlugin(),
    prerenderPlugin(),
    profileMarkdownPlugin(),
    revisionPlugin(),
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
