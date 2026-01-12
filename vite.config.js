import { defineConfig } from "vite";
import compression from "vite-plugin-compression";
import glslify from "./plugins/vite-plugin-glslify.js";
import pug from "./plugins/vite-plugin-pug.js";

if (!process.env.PORT) throw new Error("PORT is required");
const port = Number(process.env.PORT);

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
