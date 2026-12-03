import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "filter",
  kind: "scenario",
  title: "Filter",
  summary: { vi: "Thu hẹp một danh sách theo thuộc tính: bộ lọc có nhãn, nói rõ đang lọc gì, luôn có đường bỏ lọc.", en: "Narrow a list by attributes: labelled filters, a clear statement of what is applied, always a way to clear them." },
  components: ["form-field", "select", "multi-select", "chip", "button", "table", "status-dot", "empty-state", "stack"],
  related: ["ui-pattern/data-tables", "ui-pattern/empty-states", "scenario/search"],
  examples: [
    { id: "labelled-filters", file: "labelled-filters.html", title: { vi: "Mỗi bộ lọc có nhãn, nút Lọc gửi form", en: "Every filter labelled, a Filter button submits" }, kind: "do" },
    { id: "empty-with-way-out", file: "empty-with-way-out.html", title: { vi: "Không có kết quả: nói lọc gì và cho bỏ lọc", en: "No results: say what is applied and offer to clear" }, kind: "do" },
    { id: "unlabelled-select", file: "unlabelled-select.html", title: { vi: "Bộ lọc không có nhãn", en: "Filters without labels" }, kind: "dont", breaks: ["AT-ARIA-01"], why: { vi: "Khi đã chọn \"Hà Nội\", không ai biết ô này lọc tỉnh, nơi lắp hay nhóm; trình đọc màn hình cũng không có tên ô.", en: "Once \"Hà Nội\" is selected nobody can tell whether it filters province, site or group, and screen readers get no name." } },
    { id: "dead-end-empty", file: "dead-end-empty.html", title: { vi: "\"Không có dữ liệu\" không lối ra", en: "\"No data\" with no way out" }, kind: "dont", breaks: [], why: { vi: "Người dùng tưởng hệ thống mất dữ liệu, trong khi chỉ là bộ lọc quá hẹp.", en: "People think the data is gone when the filters are simply too narrow." } },
    { id: "screens-filtered", file: "screens-filtered.html", title: { vi: "Lọc màn hình theo tỉnh và trạng thái online", en: "Filter screens by province and online status" }, kind: "example" },
  ],
};
export default meta;
