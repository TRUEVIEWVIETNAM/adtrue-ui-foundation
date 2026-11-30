import type { Page } from "@playwright/test";

export const SCREEN_ORIGIN = "http://localhost:4400";
export const screenUrl = (file: string) => `${SCREEN_ORIGIN}/screens/${file}`;

/** Open a demo screen page and wait for adtrue.js, fonts and entry transitions. */
export async function openScreen(page: Page, file: string, width = 1280) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(screenUrl(file));
  await page.waitForLoadState("load");
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished.catch(() => undefined)));
  });
}
