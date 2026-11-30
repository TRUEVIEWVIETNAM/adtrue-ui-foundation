import { expect, test } from "@playwright/test";
import { screenPages } from "../../apps/demo-html/screens";
import { openScreen } from "../screens-helpers";

// Visual baselines of the demo screens (macOS rendering). Tagged @visual: CI runs on Linux and skips them.
test.describe.configure({ mode: "parallel" });

for (const p of screenPages) {
  for (const width of [360, 1280]) {
    test(`@visual screen ${p.id} ${width}`, async ({ page }, info) => {
      await openScreen(page, p.file, width);
      await page.mouse.move(width - 1, 899);
      await expect(page).toHaveScreenshot(`screen-${p.id}-${info.project.name}-${width}.png`, { fullPage: true, animations: "disabled", maxDiffPixelRatio: 0.002 });
    });
  }
}
