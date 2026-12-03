import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "responsive",
  kind: "foundation",
  title: "Responsive",
  summary: {
    vi: "Bộ breakpoint chính thức, bảng thành thẻ trên điện thoại, drawer hoặc bottom nav, vùng chạm 44px.",
    en: "The official breakpoints, tables as cards on phones, drawer or bottom nav, 44px touch targets.",
  },
  components: ["app-shell", "sidebar", "bottom-nav", "table", "grid", "stack", "card"],
  related: ["foundation/layout", "foundation/principles", "ui-pattern/navigation", "ui-pattern/data-tables"],
  examples: [
    { id: "table-labels", file: "table-labels.html", title: { vi: "Ô bảng có data-label", en: "Table cells with data-label" }, kind: "do" },
    {
      id: "table-no-labels", file: "table-no-labels.html", title: { vi: "Ô bảng không có data-label", en: "Table cells without data-label" }, kind: "dont", breaks: ["AT-ARIA-01"],
      why: { vi: "Trên điện thoại bảng thành thẻ, và thẻ không nhãn chỉ còn những con số không rõ nghĩa.", en: "On phones the table becomes cards, and cards without labels show numbers nobody can read." },
    },
    { id: "grid-collapse", file: "grid-collapse.html", title: { vi: "Lưới tự về một cột", en: "A grid that collapses to one column" }, kind: "do" },
    {
      id: "fixed-width", file: "fixed-width.html", title: { vi: "Độ rộng cố định 1200px", en: "A fixed 1200px width" }, kind: "dont",
      breaks: ["AT-STYLE-01"],
      why: { vi: "Ở 360px trang phải cuộn ngang, và nội dung bên phải nằm ngoài màn hình.", en: "At 360px the page scrolls sideways and the right-hand content is off screen." },
    },
  ],
};
export default meta;
