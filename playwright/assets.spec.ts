import { expect, test } from "@playwright/test";

const HTTP_OK = 200;

test.describe("assets - uncompressed", () => {
  test("index.html is served", async ({ request }) => {
    const response = await request.get("/");
    expect(response.status()).toBe(HTTP_OK);
    expect(response.headers()["content-type"]).toContain("text/html");
  });

  test("css is served", async ({ page, request }) => {
    await page.goto("/");
    const cssLink = page.locator('link[rel="stylesheet"]');
    const href = await cssLink.getAttribute("href");
    if (!href) {
      throw new Error("stylesheet link has no href");
    }

    const response = await request.get(href);
    expect(response.status()).toBe(HTTP_OK);
    expect(response.headers()["content-type"]).toContain("text/css");
  });

  test("js is served", async ({ page, request }) => {
    await page.goto("/");
    const script = page.locator('script[type="module"][src]');
    const src = await script.getAttribute("src");
    if (!src) {
      throw new Error("script tag has no src");
    }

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

  test("css.br is served", async ({ page, request }) => {
    await page.goto("/");
    const cssLink = page.locator('link[rel="stylesheet"]');
    const href = await cssLink.getAttribute("href");
    expect(href).toBeTruthy();

    const response = await request.get(`${href}.br`);
    expect(response.status()).toBe(HTTP_OK);
  });

  test("js.br is served", async ({ page, request }) => {
    await page.goto("/");
    const script = page.locator('script[type="module"][src]');
    const src = await script.getAttribute("src");
    expect(src).toBeTruthy();

    const response = await request.get(`${src}.br`);
    expect(response.status()).toBe(HTTP_OK);
  });

  test("favicon.svg.br is served", async ({ request }) => {
    const response = await request.get("/favicon.svg.br");
    expect(response.status()).toBe(HTTP_OK);
  });
});
