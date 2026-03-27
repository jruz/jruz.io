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
    expect(response.status()).toBe(HTTP_OK);
    expect(response.headers()["content-type"]).toContain("text/html");
  });

  test("css is served", async ({ request }) => {
    const html = await (await request.get("/")).text();
    const href = extractAttr(
      html,
      /link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/,
    );

    const response = await request.get(href);
    expect(response.status()).toBe(HTTP_OK);
    expect(response.headers()["content-type"]).toContain("text/css");
  });

  test("js is served", async ({ request }) => {
    const html = await (await request.get("/")).text();
    const src = extractAttr(html, /script[^>]+type="module"[^>]+src="([^"]+)"/);

    const response = await request.get(src);
    expect(response.status()).toBe(HTTP_OK);
    expect(response.headers()["content-type"]).toContain("javascript");
  });

  test("favicon.svg is served", async ({ request }) => {
    const response = await request.get("/favicon.svg");
    expect(response.status()).toBe(HTTP_OK);
    expect(response.headers()["content-type"]).toContain("image/svg+xml");
  });

  test("favicon.ico is served", async ({ request }) => {
    const response = await request.get("/favicon.ico");
    expect(response.status()).toBe(HTTP_OK);
  });
});

test.describe("assets - compressed", () => {
  test("index.html.br is served", async ({ request }) => {
    const response = await request.get("/index.html.br");
    expect(response.status()).toBe(HTTP_OK);
  });

  test("css.br is served", async ({ request }) => {
    const html = await (await request.get("/")).text();
    const href = extractAttr(
      html,
      /link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/,
    );

    const response = await request.get(`${href}.br`);
    expect(response.status()).toBe(HTTP_OK);
  });

  test("js.br is served", async ({ request }) => {
    const html = await (await request.get("/")).text();
    const src = extractAttr(html, /script[^>]+type="module"[^>]+src="([^"]+)"/);

    const response = await request.get(`${src}.br`);
    expect(response.status()).toBe(HTTP_OK);
  });

  test("favicon.svg.br is served", async ({ request }) => {
    const response = await request.get("/favicon.svg.br");
    expect(response.status()).toBe(HTTP_OK);
  });
});
