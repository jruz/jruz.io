import { expect } from "@playwright/test";
import { test } from "../fixtures";

test.describe("jruz.io", () => {
  test("page has correct title", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("Javier Ruz — Senior Software Engineer");
  });

  test("main heading is visible", async ({ page }) => {
    await page.goto("/");
    const heading = page.locator("h1");
    await expect(heading).toHaveText("Javier Ruz");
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

  test("navigation has contact section with signal link", async ({ page }) => {
    await page.goto("/");
    const contactSection = page
      .locator("nav section")
      .filter({ hasText: "contact" });
    const heading = contactSection.locator("h2");
    await expect(heading).toHaveText("contact");
    const link = contactSection.getByRole("link", { name: "signal" });
    await expect(link).toHaveAttribute(
      "href",
      "https://signal.me/#eu/dzxftClu4LgLepHfMHwxx73E804noX72UI6ByztOo3oGKFi0dd9FSrGsBsdjSj--",
    );
    await expect(link).toHaveAttribute("rel", "noopener");
  });

  test("whatsapp link opens web whatsapp on fine pointers", async ({
    page,
  }) => {
    await page.goto("/");
    const link = page.getByRole("link", { name: "whatsapp" });
    await expect(link).toHaveAttribute(
      "href",
      "https://web.whatsapp.com/send/?username=jruz&type=username",
    );
    await expect(link).toHaveAttribute("rel", "noopener");
  });

  test.describe("on touch devices", () => {
    test.use({ hasTouch: true });

    test("whatsapp link opens the app", async ({ page }) => {
      await page.goto("/");
      const link = page.getByRole("link", { name: "whatsapp" });
      await expect(link).toHaveAttribute(
        "href",
        "whatsapp://send/?username=jruz&type=username",
      );
    });
  });

  test("footer is visible", async ({ page }) => {
    await page.goto("/");
    const footer = page.locator("footer");
    await expect(footer).toContainText("made with");
    await expect(footer).toContainText("in the eu");
  });

  test("canvas is visible", async ({ page }) => {
    await page.goto("/");
    const canvas = page.locator("#canvas");
    await expect(canvas).toBeVisible();
  });

  test("visual snapshot", async ({ page }) => {
    await page.goto("/");
    const contactLink = page.getByRole("link", { name: "whatsapp" });
    await expect(contactLink).toBeVisible();
    const bio = page.getByRole("region", { name: "Bio" });
    await expect(bio).toBeVisible();
    await expect(page).toHaveScreenshot("index.png");
  });
});
