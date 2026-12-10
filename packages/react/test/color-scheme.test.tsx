// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { ColorSchemeScript, ColorSchemeToggle } from "../src";
import { normalizeHtml } from "./normalize";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

beforeEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
  document.cookie = "at-color-scheme=; Path=/; Max-Age=0";
  document.documentElement.removeAttribute("data-theme");
});

describe("ColorSchemeToggle", () => {
  it("server markup equals the HTML example", async () => {
    const mod = await import("../examples/color-scheme/basic");
    const html = readFileSync(join(__dirname, "..", "..", "css", "src", "components", "color-scheme", "examples", "basic.html"), "utf8");
    expect(normalizeHtml(renderToStaticMarkup(<mod.default />))).toBe(normalizeHtml(html));
  });

  it("custom labels", () => {
    const html = renderToStaticMarkup(<ColorSchemeToggle label="Theme" labels={{ light: "Light", dark: "Dark", system: "System" }} />);
    expect(html).toContain('aria-label="Theme"');
    expect(html).toContain("Light");
    expect(html).toContain("System");
  });

  it("shows itself once @adtrue/js runs and reports the picked scheme", () => {
    const seen: string[] = [];
    const el = document.createElement("div");
    document.body.append(el);
    const root = createRoot(el);
    act(() => root.render(<ColorSchemeToggle onChange={(v) => seen.push(v)} />));
    const details = el.querySelector<HTMLDetailsElement>(".at-scheme")!;
    expect(details.hidden).toBe(false);
    expect(details.getAttribute("data-scheme")).toBe("system");
    act(() => details.querySelector<HTMLButtonElement>('[data-at-scheme-value="dark"]')!.click());
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(seen).toEqual(["dark"]);
    act(() => root.unmount());
  });
});

describe("ColorSchemeScript", () => {
  it("inlines the head script", () => {
    const html = renderToStaticMarkup(<ColorSchemeScript nonce="n1" />);
    expect(html).toMatch(/^<script nonce="n1">\(function\(\)\{/);
    expect(html).toContain("at-color-scheme");
  });
});
