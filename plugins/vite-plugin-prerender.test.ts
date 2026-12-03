import { describe, expect, it } from "bun:test";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build, createServer } from "vite";
import { prerenderPlugin } from "./vite-plugin-prerender.ts";

const document = (text: string) =>
  `<!doctype html><html><head><title>${text}</title><link rel="stylesheet" href="/style.css"></head><body><canvas id="canvas"></canvas><div id="root">${text}</div><script type="module" src="/main.js"></script></body></html>`;
const moduleSource = (text: string) => {
  const html = document(text);
  return `export const render = () => ${JSON.stringify(html)};`;
};

async function createFixture(): Promise<string> {
  const temporaryDirectory = tmpdir();
  const prefix = join(temporaryDirectory, "prerender-");
  const root = await mkdtemp(prefix);
  const prerenderPath = join(root, "Prerender.gen.ts");
  const stylePath = join(root, "style.css");
  const entryPath = join(root, "main.js");
  const source = moduleSource("First");
  await writeFile(prerenderPath, source);
  await writeFile(stylePath, "body { color: red }");
  await writeFile(entryPath, "console.log('entry');");
  return root;
}

describe("prerenderPlugin", () => {
  it("builds a Vite-processed document without an HTML file", async () => {
    const root = await createFixture();
    try {
      await build({
        build: { minify: false, outDir: "dist" },
        configFile: false,
        logLevel: "silent",
        plugins: [prerenderPlugin()],
        root,
      });
      const htmlPath = join(root, "dist/index.html");
      const html = await Bun.file(htmlPath).text();
      expect(html).toContain('<div id="root">First</div>');
      expect(html).toContain('<canvas id="canvas">');
      expect(html).toMatch(/src="\/assets\/index-[^"]+\.js"/);
      expect(html).toMatch(/href="\/assets\/index-[^"]+\.css"/);
    } finally {
      await rm(root, { force: true, recursive: true });
    }
  });

  it("renders fresh HTML through Vite transforms in development", async () => {
    const root = await createFixture();
    const server = await createServer({
      configFile: false,
      plugins: [prerenderPlugin()],
      root,
      server: { port: 0 },
    });
    try {
      await server.listen();
      const address = server.httpServer?.address();
      if (!address || typeof address === "string")
        throw new Error("server address unavailable");
      const url = `http://localhost:${address.port}`;
      const first = await fetch(url);
      const html = await first.text();
      expect(html).toContain('<div id="root">First</div>');
      expect(html).toContain("/@vite/client");
      const prerenderPath = join(root, "Prerender.gen.ts");
      const source = moduleSource("Updated");
      await writeFile(prerenderPath, source);
      const updated = await fetch(`${url}/index.html`);
      const updatedHtml = await updated.text();
      expect(updatedHtml).toContain('<div id="root">Updated</div>');
      const socket = new WebSocket(
        `ws://localhost:${address.port}/`,
        "vite-hmr",
      );
      try {
        await new Promise<void>((resolve, reject) => {
          socket.addEventListener(
            "open",
            () => {
              resolve();
            },
            { once: true },
          );
          socket.addEventListener("error", reject, { once: true });
        });
        const reload = new Promise<string>((resolve) => {
          socket.addEventListener("message", (event) => {
            if (
              typeof event.data === "string" &&
              event.data.includes('"full-reload"')
            ) {
              resolve(event.data);
            }
          });
        });
        const profilePath = join(root, "Profile.res.mjs");
        server.watcher.emit("change", profilePath);
        expect(await reload).toContain('"full-reload"');
      } finally {
        socket.close();
      }
    } finally {
      await server.close();
      await rm(root, { force: true, recursive: true });
    }
  });
});
