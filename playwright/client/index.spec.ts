import { expect } from "@playwright/test";
import { test } from "../fixtures";

test.describe("jruz.io", () => {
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

  test("canvas is visible", async ({ page }) => {
    await page.goto("/");
    const canvas = page.locator("#canvas");
    await expect(canvas).toBeVisible();
  });

  test("background resolution scales with the viewport", async ({ page }) => {
    await page.setViewportSize({ height: 600, width: 800 });
    await page.goto("/");
    const canvas = page.locator("#canvas");
    await expect(canvas).toHaveAttribute("width", "400");
    await expect(canvas).toHaveAttribute("height", "300");
    await page.setViewportSize({ height: 600, width: 600 });
    await expect(canvas).toHaveAttribute("width", "300");
    await expect(canvas).toHaveAttribute("height", "300");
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
