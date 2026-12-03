import { describe, expect, it } from "bun:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "vite";
import {
  profileMarkdownPlugin,
  renderProfileDocuments,
} from "./vite-plugin-profile-markdown.ts";

describe("renderProfileDocuments", () => {
  it("renders the bio and links from its inputs", () => {
    const { llmsText, markdown } = renderProfileDocuments(
      {
        biography: "A bio.",
        name: "Someone",
        role: "Engineer",
        tagline: { action: "Contact me.", question: "An idea?" },
        url: "https://example.com/",
      },
      {
        code: {
          links: [{ href: "https://github.com/jruz", label: "github" }],
          title: "code",
        },
      },
    );
    expect(markdown).toContain("# Someone\n\nEngineer\n\nA bio.");
    expect(markdown).toContain("An idea? Contact me.");
    expect(markdown).toContain(
      "## code\n\n- [github](https://github.com/jruz)",
    );
    expect(llmsText).toContain("[Full profile](https://example.com/index.md)");
  });

  it("rejects invalid input", () => {
    expect(() => renderProfileDocuments({}, {})).toThrow();
  });
});

describe("profileMarkdownPlugin", () => {
  it("serves fresh generated files in development", async () => {
    const temporaryDirectory = tmpdir();
    const prefix = join(temporaryDirectory, "profile-markdown-");
    const root = await mkdtemp(prefix);
    const data = join(root, "data");
    await mkdir(data);
    const bioPath = join(data, "Bio.res.mjs");
    const linksPath = join(data, "Links.res.mjs");
    const firstBio = `export const name = "Someone"; export const role = "Engineer"; export const url = "https://example.com/"; export const tagline = { action: "Contact.", question: "Idea?" }; export const biography = "First bio.";`;
    await writeFile(bioPath, firstBio);
    await writeFile(
      linksPath,
      'export const code = { title: "code", links: [{ label: "first", href: "https://example.com" }] };',
    );
    const server = await createServer({
      configFile: false,
      plugins: [profileMarkdownPlugin()],
      root,
      server: { port: 0 },
    });
    try {
      await server.listen();
      const address = server.httpServer?.address();
      if (!address || typeof address === "string")
        throw new Error("server address unavailable");
      const url = `http://localhost:${address.port}`;
      const first = await fetch(`${url}/index.md`);
      const contentType = first.headers.get("content-type");
      const firstText = await first.text();
      expect(contentType).toContain("text/markdown");
      expect(firstText).toContain("First bio.");
      const updatedBio = `export const name = "Someone"; export const role = "Engineer"; export const url = "https://example.com/"; export const tagline = { action: "Contact.", question: "Idea?" }; export const biography = "Updated bio.";`;
      await writeFile(bioPath, updatedBio);
      await writeFile(
        linksPath,
        'export const code = { title: "code", links: [{ label: "updated", href: "https://example.com" }] };',
      );
      const updated = await fetch(`${url}/llms.txt`);
      const text = await updated.text();
      expect(text).toContain("Updated bio.");
      expect(text).toContain("[updated](https://example.com)");
      expect(text).toContain("https://example.com/index.md");
    } finally {
      await server.close();
      await rm(root, { force: true, recursive: true });
    }
  });
});
