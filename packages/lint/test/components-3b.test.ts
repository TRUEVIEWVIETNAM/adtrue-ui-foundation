import { describe, expect, it } from "vitest";
import { scanFile } from "../src/scan";
import { ruleById } from "../src/rules";

// Spec 2026-12-17-components-3b-design.md: lint for the batch 3b components.
const find = (src: string, id: string) => scanFile("a.html", src).filter((f) => f.ruleId === id);
const ie = (editAttrs = ' aria-label="Sửa tên playlist: Khuyến mãi Tết"') =>
  `<div class="at-inline-edit" data-at-inline-edit><span class="at-inline-edit__value">Khuyến mãi Tết</span><a class="at-icon-btn at-icon-btn--sm at-inline-edit__edit" href="/playlists/12/edit"${editAttrs}><svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="/adtrue-ui/icons/sprite.svg#at-icon-pencil"/></svg></a><form class="at-inline-edit__form" method="post" action="/playlists/12/rename" hidden data-at-js-only><input class="at-input at-input--sm" name="name" value="Khuyến mãi Tết" aria-label="Tên playlist"></form></div>`;

describe("AT-INLINE-EDIT-01 (§4)", () => {
  it("reports an inline edit inside another form", () => {
    expect(find(`<form method="post" action="/x">${ie()}</form>`, "AT-INLINE-EDIT-01").length).toBeGreaterThan(0);
  });
  it("is quiet outside a form", () => expect(find(ie(), "AT-INLINE-EDIT-01")).toEqual([]));
  it("is an error in the style category", () => expect(ruleById.get("AT-INLINE-EDIT-01")).toMatchObject({ level: "error", category: "style" }));
  it("the pencil needs a name (meta aria)", () => {
    expect(find(ie(""), "AT-ARIA-01").length).toBeGreaterThan(0);
    expect(find(ie(), "AT-ARIA-01")).toEqual([]);
  });
});
