import { defineConfig } from "vite";
import glslify from "vite-plugin-glslify";
import squint from "./plugins/vite-plugin-squint.js";

export default defineConfig({
  root: "src",
  publicDir: "../public",
  plugins: [squint(), glslify()],
  build: {
    target: "esnext",
    minify: "esbuild",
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
