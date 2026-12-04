import { expect } from "@playwright/test";
import { test } from "../fixtures";

const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error("Invalid JSON", { cause: error });
  }
};

test.use({ javaScriptEnabled: false });

test("renders the styled profile before the islands mount", async ({
  page,
}) => {
  await page.goto("/");
  const heading = page.getByRole("heading", { name: "Javier Ruz" });
  const role = page.getByText("Senior Software Engineer");
  const contact = page.locator("#island-contact");
  const getInTouch = page.locator("#island-get-in-touch");
  const biography = page.getByRole("region", { name: "Bio" });
  const body = page.locator("body");
  await expect(heading).toBeVisible();
  await expect(role).toBeVisible();
  await expect(biography).toContainText(
    "15+ years building high-performance web applications.",
  );
  await expect(contact).toBeAttached();
  await expect(getInTouch).toHaveText("Get in touch.");
  await expect(body).toHaveCSS("background-color", "rgb(0, 0, 0)");
});

test("page has correct title", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Javier Ruz — Senior Software Engineer");
});

test("navigation has code section with github link", async ({ page }) => {
  await page.goto("/");
  const codeSection = page.locator("nav section").filter({ hasText: "code" });
  const heading = codeSection.locator("h2");
  await expect(heading).toHaveText("code");
  const link = codeSection.locator("a");
  await expect(link).toHaveText("github");
  await expect(link).toHaveAttribute("href", "https://github.com/jruz");
  await expect(link).toHaveAttribute("rel", "noopener");
});

test("footer is visible", async ({ page }) => {
  await page.goto("/");
  const footer = page.locator("footer");
  await expect(footer).toContainText("made with");
  await expect(footer).toContainText("in the eu");
});

test("document includes the revision, inline styles, and browser entry", async ({
  page,
}) => {
  await page.goto("/");
  const revision = page.locator('head meta[name="revision"]');
  const inlineStyles = page.locator("head style");
  const browserEntry = page.locator('script[type="module"][src^="/assets/"]');
  await expect(revision).toHaveAttribute("content", /\S/);
  const styles = await inlineStyles.textContent();
  const embeddedFonts = styles?.match(/data:font\/woff2;base64,/g);
  expect(embeddedFonts).toHaveLength(2);
  const fontsLoaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [
      document.fonts.check('16px "iA Writer Mono"'),
      document.fonts.check('16px "iA Writer Quattro"'),
    ];
  });
  expect(fontsLoaded).toEqual([true, true]);
  await expect(browserEntry).toHaveAttribute("src", /\.js$/);
});

test("search metadata identifies the canonical profile", async ({ page }) => {
  await page.goto("/");
  const canonical = page.locator('link[rel="canonical"]');
  const alternate = page.locator('link[rel="alternate"][type="text/markdown"]');
  const ogUrl = page.locator('meta[property="og:url"]');
  await expect(canonical).toHaveAttribute("href", "https://jruz.dev/");
  await expect(alternate).toHaveAttribute("href", "https://jruz.dev/index.md");
  await expect(ogUrl).toHaveAttribute("content", "https://jruz.dev/");
  const structuredData = await page
    .locator('script[type="application/ld+json"]')
    .textContent();
  if (structuredData === null) throw new Error("Missing structured data");
  const person = parseJson(structuredData);
  expect(person).toMatchObject({
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Javier Ruz",
    sameAs: ["https://github.com/jruz"],
    url: "https://jruz.dev/",
  });
});

test("search and social previews share the short profile description", async ({
  page,
}) => {
  await page.goto("/");
  const ogTitle = page.locator('meta[property="og:title"]');
  const twitterTitle = page.locator('meta[name="twitter:title"]');
  const searchDescription = page.locator('meta[name="description"]');
  const ogDescription = page.locator('meta[property="og:description"]');
  const twitterDescription = page.locator('meta[name="twitter:description"]');
  const title = "Javier Ruz";
  const description =
    "Software Engineer with 15+ years of experience building fast web applications.";
  await expect(ogTitle).toHaveAttribute("content", title);
  await expect(twitterTitle).toHaveAttribute("content", title);
  await expect(searchDescription).toHaveAttribute("content", description);
  await expect(ogDescription).toHaveAttribute("content", description);
  await expect(twitterDescription).toHaveAttribute("content", description);
  const twitterCard = page.locator('meta[name="twitter:card"]');
  const previewImages = page.locator(
    'meta[property^="og:image"], meta[name^="twitter:image"]',
  );
  await expect(twitterCard).toHaveAttribute("content", "summary");
  await expect(previewImages).toHaveCount(0);
});
