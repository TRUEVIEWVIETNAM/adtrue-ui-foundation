import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "progressive-disclosure",
  kind: "ui-pattern",
  title: "Progressive disclosure",
  summary: { vi: "Accordion, spoiler, mục \"Nâng cao\" và hover card: giấu bớt cái ít dùng, không giấu cái bắt buộc.", en: "Accordion, spoiler, \"Advanced\" sections and hover card: hide what is rarely needed, never what is required." },
  components: ["accordion", "spoiler", "hover-card", "form-field", "fieldset"],
  related: ["ui-pattern/forms", "ui-pattern/degraded-experiences", "foundation/content", "scenario/create"],
  examples: [
    { id: "advanced-section", file: "advanced-section.html", title: { vi: "Mục \"Nâng cao\" chỉ chứa trường tuỳ chọn", en: "An \"Advanced\" section with optional fields only" }, kind: "do" },
    { id: "spoiler-description", file: "spoiler-description.html", title: { vi: "Spoiler cho mô tả dài", en: "Spoiler for a long description" }, kind: "do" },
    { id: "faq-accordion", file: "faq-accordion.html", title: { vi: "Accordion cho câu hỏi thường gặp", en: "Accordion for frequent questions" }, kind: "example" },
    { id: "hover-card", file: "hover-card.html", title: { vi: "Hover card chỉ có chữ", en: "Text-only hover card" }, kind: "example" },
    { id: "required-hidden", file: "required-hidden.html", title: { vi: "Trường bắt buộc nằm trong mục đóng", en: "A required field inside a closed section" }, kind: "dont", breaks: [], why: { vi: "Người dùng bấm Tạo rồi gặp lỗi ở trường họ chưa từng thấy.", en: "People press Create and get an error on a field they never saw." } },
    { id: "error-hidden", file: "error-hidden.html", title: { vi: "Lỗi nằm trong mục đóng", en: "An error inside a closed section" }, kind: "dont", breaks: [], why: { vi: "Form báo lỗi nhưng không thấy lỗi ở đâu.", en: "The form reports an error that nobody can see." } },
    { id: "hover-card-actions", file: "hover-card-actions.html", title: { vi: "Nút thao tác trong hover card", en: "Action buttons in a hover card" }, kind: "dont", breaks: [], why: { vi: "Hover card không tới được bằng bàn phím hay cảm ứng, nên các nút này không bấm được.", en: "A hover card cannot be reached by keyboard or touch, so these buttons cannot be pressed." } },
  ],
};
export default meta;
