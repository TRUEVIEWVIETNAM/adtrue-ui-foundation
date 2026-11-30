import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const css = readFileSync(join(import.meta.dirname, "..", "..", "dist", "adtrue.css"), "utf8");
// Bootstrap/Tabler reboot style: unlayered element rules on body.
const host = "body{font-family:Georgia,serif;color:rgb(255,0,0);background-color:rgb(0,0,255)}";

test("body.at-root wins over an unlayered host reboot", async ({ page }) => {
  await page.setContent(`<!doctype html><html data-theme="light"><head><style>${host}</style><style>${css}</style></head><body class="at-root">x</body></html>`);
  const s = await page.evaluate(() => {
    const cs = getComputedStyle(document.body);
    return { font: cs.fontFamily, color: cs.color };
  });
  expect(s.font.startsWith("Inter")).toBe(true);
  expect(s.color).not.toBe("rgb(255, 0, 0)");
});
