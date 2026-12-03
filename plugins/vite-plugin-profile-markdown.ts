import { resolve } from "node:path";
import { runnerImport } from "vite";
import type { Plugin, ResolvedConfig } from "vite";
import { z } from "zod";

const BioSchema = z
  .object({
    biography: z.string(),
    name: z.string(),
    role: z.string(),
    tagline: z.object({ action: z.string(), question: z.string() }).readonly(),
    url: z.url(),
  })
  .readonly();
const LinkSchema = z.object({ href: z.url(), label: z.string() }).readonly();
const SectionSchema = z
  .object({
    links: z.array(LinkSchema).readonly(),
    title: z.string(),
  })
  .readonly();
const LinksModuleSchema = z.object({ code: SectionSchema }).readonly();

export function renderProfileDocuments(
  bioModule: unknown,
  linksModule: unknown,
) {
  const bio = BioSchema.parse(bioModule);
  const section = LinksModuleSchema.parse(linksModule).code;
  const links = section.links
    .map(({ label, href }) => `- [${label}](${href})`)
    .join("\n");
  const markdown = `# ${bio.name}\n\n${bio.role}\n\n${bio.biography}\n\n${bio.tagline.question} ${bio.tagline.action}\n\n## ${section.title}\n\n${links}\n`;
  const profileUrl = new URL("index.md", bio.url);
  const llmsText = `${markdown}\n## Profile\n\n- [Full profile](${profileUrl.href})\n`;
  return { llmsText, markdown };
}

async function loadProfileDocuments(root: string) {
  const bioPath = resolve(root, "data/Bio.res.mjs");
  const linksPath = resolve(root, "data/Links.res.mjs");
  const bioModule = await runnerImport(bioPath);
  const linksModule = await runnerImport(linksPath);
  return renderProfileDocuments(bioModule.module, linksModule.module);
}

export function profileMarkdownPlugin(): Plugin {
  let root = "";
  return {
    configResolved(config: ResolvedConfig) {
      root = config.root;
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const path = request.url?.split("?")[0];
        if (
          (request.method !== "GET" && request.method !== "HEAD") ||
          (path !== "/index.md" && path !== "/llms.txt")
        ) {
          next();
          return;
        }
        const forwardRenderError = (cause: unknown) => {
          next(new Error(`Unable to serve ${path}`, { cause }));
        };
        loadProfileDocuments(root)
          .then(({ llmsText, markdown }) => {
            const body = path === "/index.md" ? markdown : llmsText;
            response.setHeader(
              "Content-Type",
              path === "/index.md"
                ? "text/markdown; charset=utf-8"
                : "text/plain; charset=utf-8",
            );
            response.setHeader("Cache-Control", "no-store");
            response.end(request.method === "HEAD" ? undefined : body);
          })
          .catch(forwardRenderError);
      });
    },
    async generateBundle() {
      const bioPath = resolve(root, "data/Bio.res");
      this.addWatchFile(bioPath);
      const linksSourcePath = resolve(root, "data/Links.res");
      this.addWatchFile(linksSourcePath);
      const { llmsText, markdown } = await loadProfileDocuments(root);
      this.emitFile({ fileName: "index.md", source: markdown, type: "asset" });
      this.emitFile({
        fileName: "llms.txt",
        source: llmsText,
        type: "asset",
      });
    },
    name: "vite-plugin-profile-markdown",
  };
}
