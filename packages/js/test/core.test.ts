// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { define, destroy, init } from "../src/core";
import { restoreFocus, trapFocus } from "../src/focus";
import { version } from "../src/lib";

let counter = 0;
const nextName = () => `test-${++counter}`;

beforeEach(() => {
  document.body.innerHTML = "";
});

describe("core", () => {
  it("init attaches once per element", () => {
    const name = nextName();
    const attach = vi.fn();
    define({ name, selector: `[data-at-${name}]`, attach });
    document.body.innerHTML = `<div data-at-${name}></div>`;
    init(document);
    init(document);
    expect(attach).toHaveBeenCalledTimes(1);
  });

  it("init on a subtree only touches that subtree", () => {
    const name = nextName();
    const attach = vi.fn();
    define({ name, selector: `[data-at-${name}]`, attach });
    document.body.innerHTML = `<section id="a"><div data-at-${name}></div></section><section id="b"><div data-at-${name}></div></section>`;
    init(document.getElementById("a")!);
    expect(attach).toHaveBeenCalledTimes(1);
    expect(attach.mock.calls[0][0].parentElement.id).toBe("a");
  });

  it("init includes the root element itself when it matches", () => {
    const name = nextName();
    const attach = vi.fn();
    define({ name, selector: `[data-at-${name}]`, attach });
    document.body.innerHTML = `<div id="x" data-at-${name}></div>`;
    init(document.getElementById("x")!);
    expect(attach).toHaveBeenCalledTimes(1);
  });

  it("destroy runs cleanup and allows re-attach", () => {
    const name = nextName();
    const cleanup = vi.fn();
    const attach = vi.fn(() => cleanup);
    define({ name, selector: `[data-at-${name}]`, attach });
    document.body.innerHTML = `<div data-at-${name}></div>`;
    init(document);
    destroy(document);
    expect(cleanup).toHaveBeenCalledTimes(1);
    init(document);
    expect(attach).toHaveBeenCalledTimes(2);
  });
});

describe("focus", () => {
  it("restoreFocus falls back when trigger is gone", () => {
    document.body.innerHTML = `<main id="m"><button id="t">x</button></main>`;
    const trigger = document.getElementById("t")!;
    trigger.remove();
    restoreFocus(trigger);
    expect(document.activeElement?.id).toBe("m");
  });

  it("restoreFocus prefers an explicit fallback", () => {
    document.body.innerHTML = `<main><div id="f"></div></main>`;
    restoreFocus(null, document.getElementById("f")!);
    expect(document.activeElement?.id).toBe("f");
    expect(document.getElementById("f")!.getAttribute("tabindex")).toBe("-1");
  });

  it("trapFocus cycles Tab and Shift+Tab", () => {
    document.body.innerHTML = `<div id="c"><button id="a">a</button><input id="b"><button id="z">z</button></div>`;
    const release = trapFocus(document.getElementById("c")!);
    document.getElementById("z")!.focus();
    document.getElementById("c")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
    expect(document.activeElement?.id).toBe("a");
    document.getElementById("c")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true }));
    expect(document.activeElement?.id).toBe("z");
    release();
  });

  it("exposes version", () => {
    expect(version).toBe(JSON.parse(readFileSync(join(__dirname, "..", "package.json"), "utf8")).version);
  });
});

describe("init / destroy accept what Drupal passes (64)", () => {
  const jq = (...nodes: Node[]) => {
    const o: Record<string | number, unknown> = { jquery: "1.4.4", length: nodes.length, toArray: () => nodes };
    nodes.forEach((n, i) => (o[i] = n));
    return o as unknown as ArrayLike<unknown>;
  };

  it("init accepts a jQuery-like object and skips text nodes", () => {
    const name = nextName();
    const attach = vi.fn();
    define({ name, selector: `[data-at-${name}]`, attach });
    const div = document.createElement("div");
    div.innerHTML = `<span data-at-${name}></span>`;
    document.body.append(div);
    expect(() => init(jq(div, document.createTextNode(" ")))).not.toThrow();
    expect(attach).toHaveBeenCalledTimes(1);
  });

  it("destroy accepts a jQuery-like object", () => {
    const name = nextName();
    const cleanup = vi.fn();
    define({ name, selector: `[data-at-${name}]`, attach: () => cleanup });
    const div = document.createElement("div");
    div.innerHTML = `<span data-at-${name}></span>`;
    document.body.append(div);
    init(div);
    expect(() => destroy(jq(div, document.createTextNode(" ")))).not.toThrow();
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it("init and destroy ignore null and an empty list", () => {
    expect(() => init(null)).not.toThrow();
    expect(() => destroy(null)).not.toThrow();
    expect(() => init({ length: 0 })).not.toThrow();
    expect(() => destroy({ length: 0 })).not.toThrow();
  });
});
