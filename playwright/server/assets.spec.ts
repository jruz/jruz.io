import { expect, type APIRequestContext } from "@playwright/test";
import { z } from "zod";
import { test } from "../fixtures";

const HTTP_OK = 200;

const ManifestSchema = z
  .object({
    "index.html": z.object({ file: z.string() }).readonly(),
  })
  .readonly();

const browserEntry = async (request: APIRequestContext): Promise<string> => {
  const response = await request.get("/asset-manifest.json");
  const status = response.status();
  expect(status).toBe(HTTP_OK);
  const body: unknown = await response.json();
  const manifest = ManifestSchema.parse(body);
  return `/${manifest["index.html"].file}`;
};

test.describe("assets - uncompressed", () => {
  test("index.html is served", async ({ request }) => {
    const response = await request.get("/");
    const status = response.status();
    const contentType = response.headers()["content-type"];
    expect(status).toBe(HTTP_OK);
    expect(contentType).toContain("text/html");
  });

  test("js is served", async ({ request }) => {
    const src = await browserEntry(request);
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

  test("home response negotiates Brotli compression", async ({ request }) => {
    const response = await request.get("/", {
      headers: { "Accept-Encoding": "br" },
    });
    const status = response.status();
    const contentEncoding = response.headers()["content-encoding"];
    expect(status).toBe(HTTP_OK);
    expect(contentEncoding).toBe("br");
  });

  test("js.br is served", async ({ request }) => {
    const src = await browserEntry(request);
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
