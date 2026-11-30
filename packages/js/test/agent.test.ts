// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import { destroy, init } from "../src/lib";

const COMPOSER = `<form class="at-composer" method="post" action="/ask" data-at-composer><label class="at-sr-only" for="q">Câu hỏi</label><textarea class="at-composer__input" id="q" name="message" rows="1"></textarea><div class="at-composer__bar"><button class="at-btn at-composer__send" type="submit">Gửi</button><button class="at-btn at-composer__stop" type="button">Dừng</button></div><script type="application/json" data-at-composer-commands data-at-js-only>[{"label":"/baocao","value":"/baocao "}]</script></form>`;

const mount = (html: string) => {
  document.body.innerHTML = html;
  init(document);
};
const enter = (input: HTMLElement) => input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
const tick = () => new Promise((r) => setTimeout(r, 0));

afterEach(() => {
  destroy(document);
  vi.restoreAllMocks();
});

/** Records whether the native submit was cancelled once every listener has run. */
const watchSubmit = (form: HTMLFormElement) => {
  const seen: boolean[] = [];
  form.addEventListener("submit", (e) => {
    seen.push(e.defaultPrevented);
    e.preventDefault(); // keep the test page from navigating
  });
  return seen;
};

describe("composer submit contract", () => {
  it("handled at:submit (preventDefault) cancels the native submit and clears the box", () => {
    mount(COMPOSER);
    const form = document.querySelector("form")!;
    const input = form.querySelector("textarea")!;
    const got: [string, boolean][] = [];
    form.addEventListener("at:submit", (e) => {
      got.push([(e as CustomEvent).detail.value, e.cancelable]);
      e.preventDefault();
    });
    const seen = watchSubmit(form);
    input.value = "  Màn hình nào offline?  ";
    enter(input);
    expect(got).toEqual([["Màn hình nào offline?", true]]);
    expect(seen).toEqual([true]);
    expect(input.value).toBe("");
  });

  it("unhandled at:submit lets the form submit natively and keeps the text", () => {
    mount(COMPOSER);
    const form = document.querySelector("form")!;
    const input = form.querySelector("textarea")!;
    const fired = vi.fn();
    form.addEventListener("at:submit", fired);
    const seen = watchSubmit(form);
    input.value = "Gửi bằng POST thường";
    enter(input);
    expect(fired).toHaveBeenCalledTimes(1);
    expect(seen).toEqual([false]);
    expect(input.value).toBe("Gửi bằng POST thường");
  });

  it("Enter goes through form.requestSubmit so the submit event fires", () => {
    mount(COMPOSER);
    const form = document.querySelector("form")!;
    const input = form.querySelector("textarea")!;
    const spy = vi.spyOn(form, "requestSubmit");
    const seen = watchSubmit(form);
    input.value = "hỏi";
    enter(input);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(seen.length).toBe(1);
  });

  it("empty text or running state never submits", () => {
    mount(COMPOSER);
    const form = document.querySelector("form")!;
    const input = form.querySelector("textarea")!;
    const fired = vi.fn();
    form.addEventListener("at:submit", fired);
    const seen = watchSubmit(form);
    input.value = "   ";
    enter(input);
    form.setAttribute("data-state", "running");
    input.value = "hỏi tiếp";
    enter(input);
    expect(fired).not.toHaveBeenCalled();
    expect(seen).toEqual([]);
  });

  it("the / menu does not re-parse the commands JSON on every keystroke, and bad JSON does not throw", () => {
    mount(COMPOSER);
    const input = document.querySelector("textarea")!;
    const parse = vi.spyOn(JSON, "parse");
    for (const v of ["/", "/b", "/ba", "/bao"]) {
      input.value = v;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    expect(parse.mock.calls.filter(([text]) => String(text).includes("/baocao")).length).toBeLessThanOrEqual(1);
    destroy(document);
    parse.mockRestore();
    mount(COMPOSER.replace(/\[\{"label".*?\]<\/script>/, "[oops</script>"));
    const bad = document.querySelector("textarea")!;
    bad.value = "/";
    expect(() => bad.dispatchEvent(new Event("input", { bubbles: true }))).not.toThrow();
  });
});

const CHAT = `<section class="at-chat" aria-labelledby="t" data-at-chat><header class="at-chat__head"><h2 class="at-chat__title" id="t">Trợ lý</h2></header><div class="at-chat__log" role="log" aria-live="polite" aria-label="Hội thoại" tabindex="0"><div class="at-message at-message--user"><div class="at-message__body"><p>Hỏi</p></div></div></div></section>`;

describe("chat log", () => {
  it("is aria-busy while a message streams, and not after", async () => {
    mount(CHAT);
    const log = document.querySelector(".at-chat__log")!;
    expect(log.hasAttribute("aria-busy")).toBe(false);
    const m = document.createElement("div");
    m.className = "at-message at-message--assistant";
    m.setAttribute("data-state", "streaming");
    m.innerHTML = `<div class="at-message__body"><p>Đang</p></div>`;
    log.append(m);
    await tick();
    expect(log.getAttribute("aria-busy")).toBe("true");
    m.removeAttribute("data-state");
    await tick();
    expect(log.hasAttribute("aria-busy")).toBe(false);
  });

  it("is aria-busy on attach when the markup already has a streaming message", () => {
    mount(CHAT.replace('<div class="at-message at-message--user">', '<div class="at-message at-message--assistant" data-state="streaming">'));
    expect(document.querySelector(".at-chat__log")!.getAttribute("aria-busy")).toBe("true");
  });

  it("ignores changes inside behavior-generated nodes (copy status) for the Tin mới button", async () => {
    mount(CHAT);
    const log = document.querySelector<HTMLElement>(".at-chat__log")!;
    const status = document.createElement("span");
    status.setAttribute("data-at-generated", "");
    status.setAttribute("role", "status");
    log.querySelector(".at-message__body")!.append(status);
    await tick();
    // Reader scrolls up.
    Object.defineProperty(log, "scrollHeight", { configurable: true, value: 1000 });
    Object.defineProperty(log, "clientHeight", { configurable: true, value: 100 });
    log.scrollTop = 0;
    log.dispatchEvent(new Event("scroll"));
    const jump = document.querySelector<HTMLElement>(".at-chat__jump")!;
    status.textContent = "Đã chép";
    await tick();
    expect(jump.hidden).toBe(true);
    const m = document.createElement("div");
    m.className = "at-message at-message--assistant";
    log.append(m);
    await tick();
    expect(jump.hidden).toBe(false);
  });
});
