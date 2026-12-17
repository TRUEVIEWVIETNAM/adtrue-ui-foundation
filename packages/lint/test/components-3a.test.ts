import { describe, expect, it } from "vitest";
import { scanFile } from "../src/scan";
import { ruleById } from "../src/rules";

// Spec 2026-12-17-missing-components-design.md §4: lint for the batch 3a components.
const find = (src: string, id: string) => scanFile("a.html", src).filter((f) => f.ruleId === id);

describe("AT-LINK-01 (§4.1)", () => {
  it("reports a new-tab link without noopener or a screen-reader hint", () => {
    expect(find('<a class="at-link" href="/x" target="_blank">Hướng dẫn</a>', "AT-LINK-01").length).toBeGreaterThan(0);
    expect(find('<a class="at-link" href="/x" target="_blank" rel="noopener">Hướng dẫn</a>', "AT-LINK-01")).toHaveLength(1);
  });
  it("is quiet for a correct new-tab link", () => {
    expect(find('<a class="at-link" href="/x" target="_blank" rel="noopener noreferrer">Hướng dẫn<span class="at-sr-only">(mở tab mới)</span></a>', "AT-LINK-01")).toEqual([]);
  });
  it("is an error in the style category (like AT-ARIA-01)", () => expect(ruleById.get("AT-LINK-01")).toMatchObject({ level: "error", category: "style" }));
  it("a disabled link with href breaks the meta aria rule", () => {
    expect(find('<a class="at-link" href="/x" aria-disabled="true">Xem</a>', "AT-ARIA-01").length).toBeGreaterThan(0);
    expect(find('<a class="at-link" aria-disabled="true">Xem</a>', "AT-ARIA-01")).toEqual([]);
  });
});

describe("AT-TEXT-01 (§4.2)", () => {
  const copy = (attrs: string) => `<span class="at-text__wrap"><span class="at-text at-text--mono" id="k1">abc</span><button class="at-icon-btn at-icon-btn--sm at-text__copy" type="button" ${attrs}><svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="/adtrue-ui/icons/sprite.svg#at-icon-copy"/></svg></button></span>`;
  it("reports a copy button without data-at-copy or a name", () => {
    expect(find(copy('aria-label="Chép stream key"'), "AT-TEXT-01")).toHaveLength(1);
    expect(find(copy('data-at-copy="k1"'), "AT-TEXT-01")).toHaveLength(1);
  });
  it("reports a copy button pointing at a missing id", () => {
    expect(find(copy('data-at-copy="nope" aria-label="Chép stream key"'), "AT-TEXT-01")).toHaveLength(1);
  });
  it("reports --at-lines without at-text--clamp", () => {
    expect(find('<span class="at-text" style="--at-lines: 3">Mô tả</span>', "AT-TEXT-01")).toHaveLength(1);
  });
  it("is quiet for correct markup", () => {
    expect(find(copy('data-at-copy="k1" aria-label="Chép stream key"'), "AT-TEXT-01")).toEqual([]);
    expect(find('<span class="at-text at-text--clamp" style="--at-lines: 3">Mô tả</span>', "AT-TEXT-01")).toEqual([]);
  });
});

describe("inline loading (§4.3) via meta aria", () => {
  it("needs role=status", () => {
    expect(find('<span class="at-inline-loading" data-state="loading"><span class="at-inline-loading__text">Đang lưu…</span></span>', "AT-ARIA-01").length).toBeGreaterThan(0);
    expect(find('<span class="at-inline-loading" role="status" data-state="loading"><span class="at-inline-loading__text">Đang lưu…</span></span>', "AT-ARIA-01")).toEqual([]);
  });
});

describe("AT-RESULT-01 (§4.6)", () => {
  const result = (inner: string) => `<section class="at-result at-result--success">${inner}</section>`;
  it("warns without a title or without an action", () => {
    expect(find(result('<p class="at-result__text">Xong.</p><div class="at-result__actions"><a class="at-btn" href="/">Về trang chủ</a></div>'), "AT-RESULT-01")).toHaveLength(1);
    expect(find(result('<h1 class="at-result__title">Đã gửi duyệt</h1><div class="at-result__actions"></div>'), "AT-RESULT-01")).toHaveLength(1);
  });
  it("is quiet for a full result and is a warning", () => {
    expect(find(result('<h1 class="at-result__title">Đã gửi duyệt</h1><div class="at-result__actions"><a class="at-btn" href="/">Về danh sách</a></div>'), "AT-RESULT-01")).toEqual([]);
    expect(ruleById.get("AT-RESULT-01")).toMatchObject({ level: "warn" });
  });
});

describe("toggletip and popconfirm (§4.4, §4.5) via meta aria", () => {
  it("a toggletip trigger needs a name", () => {
    const tip = (a: string) => `<details class="at-toggletip" data-at-toggletip><summary class="at-toggletip__trigger"${a}><svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="/adtrue-ui/icons/sprite.svg#at-icon-info-circle"/></svg></summary><div class="at-toggletip__content" role="note">Giải thích</div></details>`;
    expect(find(tip(""), "AT-ARIA-01").length).toBeGreaterThan(0);
    expect(find(tip(' aria-label="Giải thích Lượt phát"'), "AT-ARIA-01")).toEqual([]);
  });
  it("popconfirm content needs role=dialog and aria-labelledby", () => {
    const pc = (a: string) => `<details class="at-popconfirm" data-at-popconfirm><summary class="at-popconfirm__trigger at-btn at-btn--sm">Gỡ</summary><div class="at-popconfirm__content"${a}><p class="at-popconfirm__title" id="t1">Gỡ?</p></div></details>`;
    expect(find(pc(' role="dialog"'), "AT-ARIA-01").length).toBeGreaterThan(0);
    expect(find(pc(' role="dialog" aria-labelledby="t1"'), "AT-ARIA-01")).toEqual([]);
  });
});
