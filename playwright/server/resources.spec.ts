import { expect } from "@playwright/test";
import { test } from "../fixtures";

test.describe("search and profile resources", () => {
  test("robots.txt advertises the canonical sitemap", async ({ request }) => {
    const response = await request.get("/robots.txt");
    const status = response.status();
    const contentType = response.headers()["content-type"];
    const text = await response.text();
    expect(status).toBe(200);
    expect(contentType).toContain("text/plain");
    expect(text).toContain("Sitemap: https://jruz.dev/sitemap.xml");
  });

  test("sitemap contains the canonical home URL", async ({ request }) => {
    const response = await request.get("/sitemap.xml");
    const status = response.status();
    const contentType = response.headers()["content-type"];
    const text = await response.text();
    expect(status).toBe(200);
    expect(contentType).toContain("xml");
    expect(text).toContain("<loc>https://jruz.dev/</loc>");
  });

  test("generated markdown exposes the profile and code link", async ({
    request,
  }) => {
    const response = await request.get("/index.md");
    const status = response.status();
    const contentType = response.headers()["content-type"];
    const markdown = await response.text();
    expect(status).toBe(200);
    expect(contentType).toContain("text/markdown");
    expect(markdown).toContain("# Javier Ruz");
    expect(markdown).toContain("Senior Software Engineer");
    expect(markdown).toContain("https://github.com/jruz");
  });

  test("llms.txt includes the generated profile and its canonical link", async ({
    request,
  }) => {
    const response = await request.get("/llms.txt");
    const status = response.status();
    const contentType = response.headers()["content-type"];
    const text = await response.text();
    expect(status).toBe(200);
    expect(contentType).toContain("text/plain");
    expect(text).toContain("# Javier Ruz");
    expect(text).toContain("https://jruz.dev/index.md");
    expect(text).toContain("https://github.com/jruz");
  });
});
