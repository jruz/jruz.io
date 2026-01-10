import { defineConfig } from "vite";
import compression from "vite-plugin-compression";
import glslify from "./plugins/vite-plugin-glslify.js";
import pug from "./plugins/vite-plugin-pug.js";

export default defineConfig({
  root: "src",
  publicDir: "static",
  plugins: [
    glslify(),
    pug(),
    compression({ algorithm: "gzip" }),
    compression({ algorithm: "brotliCompress" }),
  ],
  server: {
    port: Number(process.env.PORT) || 5199,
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
