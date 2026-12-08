import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { allClasses, components } from "../src/registry";

describe("1.12 shell, sidebar and topbar metadata & styles", () => {
  const classes = allClasses(components);
  it("registers sidebar toggle and tooltip elements and app-shell collapsed state", () => {
    expect(classes.has("at-sidebar__toggle")).toBe(true);
    expect(classes.has("at-sidebar__tooltip")).toBe(true);
    const shell = components.find((c) => c.name === "app-shell")!;
    expect(shell.states.some((s) => s.attr === "data-collapsed")).toBe(true);
    const sidebar = components.find((c) => c.name === "sidebar")!;
    expect(sidebar.aria.some((a) => a.selector.includes(".at-sidebar__toggle") && a.requires.includes("aria-label"))).toBe(true);
  });

  it("registers topbar mistakes and account example", () => {
    const topbar = components.find((c) => c.name === "topbar")!;
    expect(topbar.mistakes.length).toBeGreaterThanOrEqual(2);
    expect(topbar.examples.some((e) => e.file === "account.html")).toBe(true);
  });

  it("reuses rail rules at >=1200px via :not([data-collapsed=\"true\"]) and hides crumb under 600px", () => {
    const shellCss = readFileSync("packages/css/src/components/app-shell/app-shell.css", "utf8");
    expect(shellCss).toContain('.at-shell:not([data-collapsed="true"])');
    const topbarCss = readFileSync("packages/css/src/components/topbar/topbar.css", "utf8");
    expect(topbarCss).toMatch(/@media \(max-width: 599px\)[\s\S]*\.at-topbar__crumb\s*\{\s*display:\s*none;/);
    const menuCss = readFileSync("packages/css/src/components/dropdown-menu/dropdown-menu.css", "utf8");
    expect(menuCss).toMatch(/\.at-menu__content\s*>\s*form\s*\{\s*margin:\s*0;/);
  });
});
