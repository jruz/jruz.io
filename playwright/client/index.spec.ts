import { expect } from "@playwright/test";
import { test } from "../fixtures";

test.describe("jruz.io", () => {
  test("page has correct title", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("jruz");
  });

  test("main heading is visible", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveText("jruz");
  });

  test("navigation has code section with codeberg link", async ({ page }) => {
    await page.goto("/");
    const codeSection = page.locator("nav section").filter({ hasText: "code" });
    await expect(codeSection.locator("h2")).toHaveText("code");
    const link = codeSection.locator("a");
    await expect(link).toHaveText("codeberg");
    await expect(link).toHaveAttribute("href", "https://codeberg.org/jruz");
    await expect(link).toHaveAttribute("rel", "noopener");
  });

  test("navigation has contact section with signal link", async ({ page }) => {
    await page.goto("/");
    const contactSection = page
      .locator("nav section")
      .filter({ hasText: "contact" });
    await expect(contactSection.locator("h2")).toHaveText("contact");
    const link = contactSection.locator("a");
    await expect(link).toHaveText("signal");
    await expect(link).toHaveAttribute(
      "href",
      "https://signal.me/#eu/jruz.312",
    );
    await expect(link).toHaveAttribute("rel", "noopener");
  });

  test("footer is visible", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("footer")).toContainText("made with");
    await expect(page.locator("footer")).toContainText("in the eu");
  });

  test("canvas is visible", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#canvas")).toBeVisible();
  });

  test("visual snapshot", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#canvas")).toBeVisible();
    await page.locator("#canvas").evaluate((el) => {
      el.style.visibility = "hidden";
    });
    await expect(page).toHaveScreenshot("index.png");
  });
});
