import { expect, type Locator } from "@playwright/test";
import { test } from "../fixtures";

const expectRendered = async (canvas: Locator) => {
  await canvas.evaluate((element) => {
    element.style.filter = "brightness(0)";
  });
  const black = await canvas.screenshot();
  await canvas.evaluate((element) => {
    element.style.removeProperty("filter");
  });
  await expect.poll(() => canvas.screenshot()).not.toEqual(black);
};

test.describe("reduced motion background", () => {
  test("renders a still frame and redraws it after resizing", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ height: 600, width: 800 });
    await page.goto("/");
    await page.addStyleTag({
      content: ".page__content { visibility: hidden }",
    });
    const canvas = page.locator("#canvas");
    await expect(canvas).toHaveAttribute("width", "400");
    await expectRendered(canvas);
    const initial = await canvas.screenshot();
    await page.waitForTimeout(500);
    const unchanged = await canvas.screenshot();
    expect(unchanged).toEqual(initial);

    await page.setViewportSize({ height: 600, width: 600 });
    await expect(canvas).toHaveAttribute("width", "300");
    await expectRendered(canvas);
    await page.setViewportSize({ height: 600, width: 800 });
    await expect(canvas).toHaveAttribute("width", "400");
    await expect.poll(() => canvas.screenshot()).toEqual(initial);
  });

  test("stops and resumes animation when the preference changes", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ height: 600, width: 800 });
    await page.goto("/");
    await page.addStyleTag({
      content: ".page__content { visibility: hidden }",
    });
    const canvas = page.locator("#canvas");
    await expect(canvas).toHaveAttribute("width", "400");
    await expectRendered(canvas);
    const still = await canvas.screenshot();

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect.poll(() => canvas.screenshot()).not.toEqual(still);
    const animated = await canvas.screenshot();
    await expect.poll(() => canvas.screenshot()).not.toEqual(animated);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(() => canvas.screenshot()).toEqual(still);
    await page.waitForTimeout(500);
    const unchanged = await canvas.screenshot();
    expect(unchanged).toEqual(still);
  });
});
