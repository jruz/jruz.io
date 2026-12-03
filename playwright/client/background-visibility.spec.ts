import { expect, type Locator, type Page } from "@playwright/test";
import { test } from "../fixtures";

const simulateVisibility = async (page: Page, hidden: boolean) => {
  await page.evaluate((isHidden) => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: isHidden,
    });
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: isHidden ? "hidden" : "visible",
    });
    document.dispatchEvent(new Event("visibilitychange"));
  }, hidden);
};

const clearCanvas = (canvas: Locator) =>
  canvas.evaluate(
    (element) =>
      new Promise<void>((resolve) => {
        if (!(element instanceof HTMLCanvasElement)) {
          throw new Error("Background is not a canvas");
        }
        const gl = element.getContext("webgl");
        if (gl === null) throw new Error("Background has no WebGL context");
        requestAnimationFrame(() => {
          gl.clearColor(0, 0, 0, 1);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.flush();
          resolve();
        });
      }),
  );

const blackFrame = async (canvas: Locator) => {
  await canvas.evaluate((element) => {
    element.style.filter = "brightness(0)";
  });
  const frame = await canvas.screenshot();
  await canvas.evaluate((element) => {
    element.style.removeProperty("filter");
  });
  return frame;
};

const expectDifferentFrame = async (canvas: Locator, previous: Buffer) => {
  await expect
    .poll(async () => {
      const frame = await canvas.screenshot();
      return previous.equals(frame);
    })
    .toBe(false);
};

test("background animation resumes after simulated visibility changes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.addStyleTag({ content: ".page__content { visibility: hidden }" });
  const canvas = page.locator("#canvas");
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAttribute("width", /\d+/);
  const initialFrame = await canvas.screenshot();
  await expectDifferentFrame(canvas, initialFrame);

  await simulateVisibility(page, true);
  await clearCanvas(canvas);
  const blankFrame = await blackFrame(canvas);
  await expect.poll(() => canvas.screenshot()).toEqual(blankFrame);
  await simulateVisibility(page, false);
  await expectDifferentFrame(canvas, blankFrame);
  const resumedFrame = await canvas.screenshot();
  await expectDifferentFrame(canvas, resumedFrame);
});

test("reduced-motion background redraws after simulated visibility changes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.addStyleTag({ content: ".page__content { visibility: hidden }" });
  const canvas = page.locator("#canvas");
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAttribute("width", /\d+/);
  const initialBlackFrame = await blackFrame(canvas);
  await expectDifferentFrame(canvas, initialBlackFrame);
  await simulateVisibility(page, true);
  await clearCanvas(canvas);
  const blankFrame = await blackFrame(canvas);
  await expect.poll(() => canvas.screenshot()).toEqual(blankFrame);
  await simulateVisibility(page, false);
  await expectDifferentFrame(canvas, blankFrame);
});
