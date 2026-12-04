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

  test("page accessibility tree excludes decorative elements", async ({
    page,
  }) => {
    await page.goto("/");
    const whatsapp = page.getByRole("link", { name: "whatsapp" });
    const navigation = page.getByRole("navigation");
    const footer = page.locator("footer");
    const canvas = page.locator("canvas");
    await expect(whatsapp).toBeVisible();
    await expect(navigation).toMatchAriaSnapshot(`
      - navigation:
        - heading "contact" [level=2]
        - list:
          - listitem:
            - link "email"
          - listitem:
            - link "signal"
          - listitem:
            - link "whatsapp"
        - heading "code" [level=2]
        - list:
          - listitem:
            - link "github"
    `);
    await expect(footer).toMatchAriaSnapshot(`
      - text: made with ♥︎ in the eu
    `);
    await expect(canvas).toHaveAttribute("aria-hidden", "true");
  });

  test("contact links have accessible target sizes", async ({ page }) => {
    await page.goto("/");
    const contact = page.locator("nav section").filter({ hasText: "contact" });
    const links = contact.getByRole("link");
    await expect(links).toHaveCount(3);
    const allLinks = await links.all();
    const measurements = allLinks.map((link) => link.boundingBox());
    const boxes = await Promise.all(measurements);
    boxes.forEach((box) => {
      if (box === null) throw new Error("Contact link has no bounding box");
      expect(box.width).toBeGreaterThanOrEqual(24);
      expect(box.height).toBeGreaterThanOrEqual(24);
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
