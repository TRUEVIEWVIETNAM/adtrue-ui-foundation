// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { spriteFromScript, spriteUrl } from "../src/overlay";

beforeEach(() => {
  document.body.innerHTML = "";
  document.documentElement.removeAttribute("data-at-sprite");
});

describe("spriteFromScript", () => {
  it("dist served under a sub path", () =>
    expect(spriteFromScript("https://x.github.io/adtrue-ui-foundation/adtrue-ui/adtrue.js")).toBe("https://x.github.io/adtrue-ui-foundation/adtrue-ui/icons/sprite.svg"));
  it("minified file name", () => expect(spriteFromScript("/app/ui/adtrue.min.js")).toBe("/app/ui/icons/sprite.svg"));
  it("drops query and hash", () => expect(spriteFromScript("/sub/adtrue-ui/adtrue.js?v=3#x")).toBe("/sub/adtrue-ui/icons/sprite.svg"));
  it("other bundles are not guessed", () => expect(spriteFromScript("/_next/static/chunks/main-abc.js")).toBeNull());
  it("same origin as the page gives a path, like icons rendered by React", () =>
    expect(spriteFromScript("http://localhost:4400/adtrue-ui/adtrue.js", "http://localhost:4400")).toBe("/adtrue-ui/icons/sprite.svg"));
  it("another origin stays absolute", () =>
    expect(spriteFromScript("https://cdn.example/adtrue-ui/adtrue.js", "http://localhost:4400")).toBe("https://cdn.example/adtrue-ui/icons/sprite.svg"));
  it("no script", () => {
    expect(spriteFromScript(null)).toBeNull();
    expect(spriteFromScript(undefined)).toBeNull();
    expect(spriteFromScript("")).toBeNull();
  });
});

describe("spriteUrl", () => {
  it("data-at-sprite wins over an icon on the page", () => {
    document.documentElement.setAttribute("data-at-sprite", "/cfg/sprite.svg");
    document.body.innerHTML = `<svg><use href="/page/icons/sprite.svg#at-icon-x"/></svg>`;
    expect(spriteUrl()).toBe("/cfg/sprite.svg");
  });
  it("empty data-at-sprite is ignored", () => {
    document.documentElement.setAttribute("data-at-sprite", "");
    document.body.innerHTML = `<svg><use href="/page/icons/sprite.svg#at-icon-x"/></svg>`;
    expect(spriteUrl()).toBe("/page/icons/sprite.svg");
  });
  it("icon on the page", () => {
    document.body.innerHTML = `<svg><use href="/page/icons/sprite.svg#at-icon-x"/></svg>`;
    expect(spriteUrl()).toBe("/page/icons/sprite.svg");
  });
  it("falls back to the documented default when nothing else is known", () => expect(spriteUrl()).toBe("/adtrue-ui/icons/sprite.svg"));
  it("module loads without a DOM (SSR)", async () => {
    vi.resetModules();
    vi.stubGlobal("document", undefined);
    try {
      await expect(import("../src/overlay")).resolves.toBeDefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
