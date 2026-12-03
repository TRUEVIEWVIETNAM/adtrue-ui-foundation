import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "view",
  kind: "scenario",
  title: "View",
  summary: { vi: "Xem chi tiết một bản ghi: điều quan trọng nhất trước, con số có ngữ cảnh, biểu đồ có lời tóm tắt.", en: "Look at one record in detail: the most important thing first, numbers with context, charts with a written summary." },
  components: ["page-header", "status-dot", "dropdown-menu", "stat-strip", "chart", "card", "table", "description-list", "tabs"],
  related: ["ui-pattern/data-visualization", "ui-pattern/progressive-disclosure", "scenario/edit", "foundation/content"],
  examples: [
    { id: "stats-with-context", file: "stats-with-context.html", title: { vi: "Con số kèm tổng và so sánh", en: "Figures with a total and a comparison" }, kind: "do" },
    { id: "chart-summary", file: "chart-summary.html", title: { vi: "Biểu đồ có lời tóm tắt", en: "A chart with a written summary" }, kind: "do" },
    { id: "chart-no-text", file: "chart-no-text.html", title: { vi: "Biểu đồ không có chữ thay thế", en: "A chart with no text alternative" }, kind: "dont", breaks: ["AT-ARIA-01"], why: { vi: "Người dùng trình đọc màn hình không biết biểu đồ nói gì, và không ai đọc được con số chính xác.", en: "Screen reader users cannot tell what the chart says, and nobody can read an exact figure from it." } },
    { id: "raw-values", file: "raw-values.html", title: { vi: "Giá trị thô từ API", en: "Raw values from the API" }, kind: "dont", breaks: [], why: { vi: "Số không có dấu chấm nghìn, ngày ISO và mã trạng thái bắt người dùng tự dịch, dễ đọc sai một chữ số không.", en: "Numbers without separators, ISO dates and status codes make people translate, and a missing zero is easy to misread." } },
    { id: "campaign-detail", file: "campaign-detail.html", title: { vi: "Chi tiết chiến dịch: số liệu và lịch phát", en: "Campaign detail: figures and play schedule" }, kind: "example" },
  ],
};
export default meta;
