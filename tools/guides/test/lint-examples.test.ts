import { describe, expect, it } from "vitest";
import { lintGuideExamples } from "../src/lint-examples";
import type { Guide, GuideExample } from "../src/types";

const DANGER = '<button class="at-btn at-btn--danger" type="button">Xoá</button>\n'; // AT-VARIANT-01
const ICON_NO_LABEL = '<button class="at-icon-btn" type="button"><svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="/adtrue-ui/icons/sprite.svg#at-icon-x"/></svg></button>\n'; // AT-ARIA-01
const CLEAN = '<button class="at-btn at-btn--filled" type="button">Lưu</button>\n';
const why = { vi: "Sai.", en: "Wrong." };

function guide(examples: [GuideExample, string][]): Guide {
  return {
    meta: { id: "sample", kind: "ui-pattern", title: "Sample", summary: { vi: "", en: "" }, components: [], related: [], examples: examples.map(([e]) => e) },
    dir: "ui-patterns/sample",
    vi: [],
    en: [],
    html: Object.fromEntries(examples.map(([e, h]) => [e.id, h])),
  };
}
const ex = (id: string, kind: GuideExample["kind"], breaks?: string[]): GuideExample => ({ id, file: `${id}.html`, title: why, kind, breaks, why: kind === "dont" ? why : undefined });

describe("lintGuideExamples", () => {
  it("a clean do and a dont breaking exactly its rules pass", () => {
    expect(lintGuideExamples([guide([[ex("ok", "do"), CLEAN], [ex("variant", "dont", ["AT-VARIANT-01"]), DANGER], [ex("ux", "dont", []), CLEAN]])])).toEqual([]);
  });
  it("a do or example with a finding fails", () => {
    expect(lintGuideExamples([guide([[ex("bad-do", "example"), DANGER]])])).toEqual(["sample/bad-do: unexpected AT-VARIANT-01 (line 1)"]);
  });
  it("a dont with an extra finding fails on the extra rule", () => {
    const html = DANGER + ICON_NO_LABEL;
    expect(lintGuideExamples([guide([[ex("extra", "dont", ["AT-VARIANT-01"]), html]])])).toEqual(["sample/extra: unexpected AT-ARIA-01 (line 2)"]);
  });
  it("a dont that does not break its declared rule fails", () => {
    expect(lintGuideExamples([guide([[ex("silent", "dont", ["AT-VARIANT-01"]), CLEAN]])])).toEqual(["sample/silent: expected AT-VARIANT-01, not found"]);
  });
});
