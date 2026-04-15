import { expect } from "@playwright/test";
import { test } from "../fixtures";

const HTTP_OK = 200;

const extractAttr = (html: string, pattern: RegExp): string => {
  const match = html.match(pattern);
  if (!match?.[1]) {
    throw new Error(`No match for ${pattern.source} in HTML`);
  }
  return match[1];
};

test.describe("assets - uncompressed", () => {
  test("index.html is served", async ({ request }) => {
    const response = await request.get("/");
    const status = response.status();
    const contentType = response.headers()["content-type"];
    expect(status).toBe(HTTP_OK);
    expect(contentType).toContain("text/html");
  });

  test("revision meta tag is present", async ({ request }) => {
    const response = await request.get("/");
    const html = await response.text();
    const revision = extractAttr(
      html,
      /meta[^>]+name="revision"[^>]+content="([^"]+)"/,
    );
    expect(revision).toBeTruthy();
  });

  test("css is served", async ({ request }) => {
    const index = await request.get("/");
    const html = await index.text();
    const href = extractAttr(
      html,
      /link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/,
    );

    const response = await request.get(href);
    const status = response.status();
    const contentType = response.headers()["content-type"];
    expect(status).toBe(HTTP_OK);
    expect(contentType).toContain("text/css");
  });

  test("js is served", async ({ request }) => {
    const index = await request.get("/");
    const html = await index.text();
    const src = extractAttr(html, /script[^>]+type="module"[^>]+src="([^"]+)"/);

    const response = await request.get(src);
    const status = response.status();
    const contentType = response.headers()["content-type"];
    expect(status).toBe(HTTP_OK);
    expect(contentType).toContain("javascript");
  });

  test("favicon.svg is served", async ({ request }) => {
    const response = await request.get("/favicon.svg");
    const status = response.status();
    const contentType = response.headers()["content-type"];
    expect(status).toBe(HTTP_OK);
    expect(contentType).toContain("image/svg+xml");
  });

  test("favicon.ico is served", async ({ request }) => {
    const response = await request.get("/favicon.ico");
    const status = response.status();
    expect(status).toBe(HTTP_OK);
  });
});

test.describe("assets - compressed", () => {
  test("index.html.br is served", async ({ request }) => {
    const response = await request.get("/index.html.br");
    const status = response.status();
    expect(status).toBe(HTTP_OK);
  });

  test("css.br is served", async ({ request }) => {
    const index = await request.get("/");
    const html = await index.text();
    const href = extractAttr(
      html,
      /link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/,
    );

    const response = await request.get(`${href}.br`);
    const status = response.status();
    expect(status).toBe(HTTP_OK);
  });

  test("js.br is served", async ({ request }) => {
    const index = await request.get("/");
    const html = await index.text();
    const src = extractAttr(html, /script[^>]+type="module"[^>]+src="([^"]+)"/);

    const response = await request.get(`${src}.br`);
    const status = response.status();
    expect(status).toBe(HTTP_OK);
  });

  test("favicon.svg.br is served", async ({ request }) => {
    const response = await request.get("/favicon.svg.br");
    const status = response.status();
    expect(status).toBe(HTTP_OK);
  });
});
