import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "forms",
  kind: "ui-pattern",
  title: "Forms",
  summary: { vi: "Nhãn trên ô, xếp dọc, lỗi ngay tại ô, một nút chính.", en: "Labels above inputs, one column, errors at the field, one primary button." },
  components: ["form-field", "input", "select", "textarea", "color-picker", "mentions", "fieldset", "grid", "stack", "alert", "button"],
  related: ["ui-pattern/saving", "foundation/content", "scenario/create", "scenario/edit"],
  examples: [
    { id: "labels-above", file: "labels-above.html", title: { vi: "Nhãn trên ô, bắt buộc và không bắt buộc", en: "Labels above, required and optional" }, kind: "do" },
    { id: "field-error", file: "field-error.html", title: { vi: "Lỗi ngay tại ô", en: "Error at the field" }, kind: "do" },
    { id: "error-summary", file: "error-summary.html", title: { vi: "Tóm tắt lỗi cho form dài", en: "Error summary for a long form" }, kind: "do" },
    { id: "fieldset-actions", file: "fieldset-actions.html", title: { vi: "Nhóm bằng fieldset, một nút chính", en: "Grouped with a fieldset, one primary button" }, kind: "do" },
    { id: "placeholder-label", file: "placeholder-label.html", title: { vi: "Placeholder thay cho nhãn", en: "Placeholder instead of a label" }, kind: "dont", breaks: ["AT-ARIA-01"], why: { vi: "Placeholder biến mất khi gõ, chữ nhạt khó đọc và trình đọc màn hình không coi nó là tên ô.", en: "The placeholder disappears on typing, its pale text is hard to read and screen readers do not treat it as the field's name." } },
    { id: "error-color-only", file: "error-color-only.html", title: { vi: "Lỗi chỉ bằng viền đỏ", en: "Error shown only as a red border" }, kind: "dont", breaks: ["AT-ARIA-01"], why: { vi: "Viền đỏ không nói sai ở đâu, sửa thế nào, và người mù màu hay dùng trình đọc màn hình không nhận ra.", en: "A red border does not say what is wrong or how to fix it, and colour-blind or screen reader users miss it." } },
    { id: "two-primary", file: "two-primary.html", title: { vi: "Ba nút cùng tô đậm", en: "Three filled buttons" }, kind: "dont", breaks: [], why: { vi: "Khi mọi nút đều đậm, không nút nào là hành động chính; nút xoá form cạnh nút gửi dễ bấm nhầm và mất dữ liệu.", en: "When every button is filled none is the main action, and a reset next to submit is easy to hit by mistake and loses the data." } },
  ],
};
export default meta;
