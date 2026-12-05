import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "layout",
  kind: "foundation",
  title: "Layout",
  summary: {
    vi: "App shell, độ rộng nội dung, lưới, khoảng cách giữa các khối và page header.",
    en: "App shell, content width, grid, spacing between blocks and the page header.",
  },
  components: ["app-shell", "sidebar", "container", "grid", "stack", "page-header", "card", "description-list"],
  related: ["foundation/principles", "foundation/responsive", "ui-pattern/navigation", "ui-pattern/data-tables"],
  examples: [
    { id: "page-structure", file: "page-structure.html", title: { vi: "Page header rồi các khối cách nhau 16px", en: "Page header, then blocks 16px apart" }, kind: "do" },
    { id: "two-column", file: "two-column.html", title: { vi: "Hai cột bằng at-grid", en: "Two columns with at-grid" }, kind: "do" },
    { id: "narrow-form", file: "narrow-form.html", title: { vi: "Form trong vùng chứa hẹp", en: "A form in a narrow container" }, kind: "example" },
    {
      id: "margin-spacing", file: "margin-spacing.html", title: { vi: "Khoảng cách bằng margin tự viết", en: "Spacing with a hand-written margin" }, kind: "dont",
      breaks: ["AT-STYLE-01", "AT-SPACE-01"],
      why: { vi: "30px nằm ngoài lưới 4px và chỉ đúng ở một chỗ; at-stack giữ nhịp chung cho cả trang.", en: "30px is off the 4px grid and fixes one spot only; at-stack keeps one rhythm for the whole page." },
    },
    {
      id: "two-titles", file: "two-titles.html", title: { vi: "Hai h1 và hai nút chính", en: "Two h1 and two main actions" }, kind: "dont", breaks: ["AT-ACTIONS-01"],
      why: { vi: "Trình đọc màn hình gặp hai tiêu đề cấp một, và hai nút đậm làm người dùng không biết bắt đầu từ đâu.", en: "Screen readers meet two top-level titles, and two filled buttons leave people unsure where to start." },
    },
  ],
};
export default meta;
