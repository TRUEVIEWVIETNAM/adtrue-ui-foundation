import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "overflow-content",
  kind: "ui-pattern",
  title: "Overflow content",
  summary: { vi: "Chữ dài hơn chỗ: khi nào cắt, xuống dòng, kẹp dòng, mở rộng hay dồn vào menu \"…\".", en: "Text longer than its space: when to truncate, wrap, clamp, expand or move into a \"…\" menu." },
  components: ["text", "spoiler", "dropdown-menu", "table", "tooltip", "back-to-top"],
  related: ["ui-pattern/data-tables", "ui-pattern/progressive-disclosure", "foundation/content"],
  examples: [
    { id: "table-row", file: "table-row.html", title: { vi: "Dòng bảng: tên cắt một dòng, mã và số hiện đủ, tối đa 2 hành động", en: "Table row: name cut to one line, code and number in full, at most 2 actions" }, kind: "do" },
    { id: "code-copy", file: "code-copy.html", title: { vi: "Mã dài: chữ đơn cách, hiện đủ, có nút chép", en: "Long code: monospace, in full, with a copy button" }, kind: "do" },
    { id: "description-clamp", file: "description-clamp.html", title: { vi: "Mô tả kẹp 2 dòng", en: "Description clamped to 2 lines" }, kind: "do" },
    { id: "truncated-id", file: "truncated-id.html", title: { vi: "Mã bị cắt mất phần đuôi", en: "A code with its end cut off" }, kind: "dont", breaks: [], why: { vi: "Hai stream key khác nhau trông giống hệt, và không ai chép hay đối chiếu được phần bị ẩn.", en: "Two different stream keys look the same, and nobody can copy or compare the hidden part." } },
    { id: "too-many-actions", file: "too-many-actions.html", title: { vi: "Năm hành động hiện ra trên một dòng", en: "Five actions shown on one row" }, kind: "dont", breaks: [], why: { vi: "Hành động chính lẫn vào hành động hiếm dùng, và dòng bảng xuống thành nhiều dòng trên màn hình hẹp.", en: "The main action drowns among rare ones, and the row wraps on narrow screens." } },
  ],
};
export default meta;
