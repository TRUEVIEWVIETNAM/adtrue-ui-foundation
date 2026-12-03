import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "data-visualization",
  kind: "ui-pattern",
  title: "Data visualization",
  summary: { vi: "Khi nào dùng biểu đồ, stat strip, ring progress hay chỉ một con số hoặc bảng; màu series và định dạng số.", en: "When to use a chart, stat strip, ring progress or just a number or table; series colours and number formats." },
  components: ["chart", "stat-strip", "ring-progress", "table", "status-dot", "spoiler"],
  related: ["ui-pattern/data-tables", "ui-pattern/empty-states", "ui-pattern/degraded-experiences", "foundation/content", "scenario/view"],
  examples: [
    { id: "stat-strip", file: "stat-strip.html", title: { vi: "Stat strip cho vài con số chính", en: "Stat strip for a few key numbers" }, kind: "do" },
    { id: "chart-with-table", file: "chart-with-table.html", title: { vi: "Biểu đồ có tóm tắt và bảng số liệu", en: "Chart with a summary and a data table" }, kind: "do" },
    { id: "ring-progress", file: "ring-progress.html", title: { vi: "Ring progress cho một tỷ lệ có giới hạn", en: "Ring progress for a bounded ratio" }, kind: "example" },
    { id: "chart-no-summary", file: "chart-no-summary.html", title: { vi: "Biểu đồ không có tóm tắt", en: "Chart without a summary" }, kind: "dont", breaks: ["AT-ARIA-01"], why: { vi: "Trình đọc màn hình không biết biểu đồ nói gì.", en: "Screen readers cannot tell what the chart says." } },
    { id: "colour-only", file: "colour-only.html", title: { vi: "Chỉ dùng màu để nói trạng thái", en: "Status by colour alone" }, kind: "dont", breaks: [], why: { vi: "Người mù màu và trình đọc màn hình không phân biệt được các chấm.", en: "Colour-blind people and screen readers cannot tell the dots apart." } },
    { id: "chart-for-one-number", file: "chart-for-one-number.html", title: { vi: "Biểu đồ cho một con số", en: "A chart for one number" }, kind: "dont", breaks: [], why: { vi: "Một cột không so sánh với gì; con số viết ra đọc nhanh hơn.", en: "One bar compares with nothing; the number written out reads faster." } },
  ],
};
export default meta;
