import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "data-tables",
  kind: "ui-pattern",
  title: "Data tables & lists",
  summary: { vi: "Hàng lọc, bảng, phân trang, chọn nhiều; khi nào dùng danh sách hay lưới media.", en: "Filter row, table, pagination, bulk selection; when a list or media grid fits better." },
  components: ["search", "form-field", "select", "button", "stack", "table", "checkbox", "status-dot", "pagination", "grid", "media-thumb", "list", "event-calendar", "schedule", "timeline"],
  related: ["scenario/filter", "scenario/search", "ui-pattern/empty-states", "ui-pattern/loading", "foundation/responsive"],
  examples: [
    { id: "filter-row", file: "filter-row.html", title: { vi: "Hàng lọc trên bảng", en: "Filter row above the table" }, kind: "do" },
    { id: "table", file: "table.html", title: { vi: "Bảng có chọn nhiều, sắp xếp và thao tác theo hàng", en: "Table with bulk selection, sorting and row actions" }, kind: "do" },
    { id: "pagination", file: "pagination.html", title: { vi: "Phân trang giữ bộ lọc", en: "Pagination that keeps the filters" }, kind: "do" },
    { id: "short-list", file: "short-list.html", title: { vi: "Danh sách ngắn không cần cột", en: "A short list without columns" }, kind: "example" },
    { id: "media-grid", file: "media-grid.html", title: { vi: "Lưới media cho bản ghi dạng hình", en: "Media grid for visual records" }, kind: "example" },
    { id: "no-data-label", file: "no-data-label.html", title: { vi: "Ô bảng thiếu data-label", en: "Table cells without data-label" }, kind: "dont", breaks: ["AT-ARIA-01"], why: { vi: "Trên điện thoại mỗi hàng thành một thẻ; thiếu data-label thì giá trị đứng trơ trọi, không biết là cột nào.", en: "On phones each row becomes a card; without data-label the values stand alone and nobody knows which column they belong to." } },
    { id: "row-filled-buttons", file: "row-filled-buttons.html", title: { vi: "Nút tô đậm ở mỗi hàng", en: "Filled buttons on every row" }, kind: "dont", breaks: [], why: { vi: "Hàng chục nút đậm lặp lại át hành động chính của trang, và nút Xoá đỏ chỉ cách một cú bấm dễ gây xoá nhầm.", en: "Dozens of repeated filled buttons drown the page's main action, and a red Delete one click away invites mistakes." } },
  ],
};
export default meta;
