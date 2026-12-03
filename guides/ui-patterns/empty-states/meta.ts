import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "empty-states",
  kind: "ui-pattern",
  title: "Empty states",
  summary: { vi: "Chưa có dữ liệu, lọc không ra kết quả, lỗi tải: luôn kèm hành động tiếp theo.", en: "Nothing yet, no results, failed to load: always with a next action." },
  components: ["empty-state", "alert", "button", "table"],
  related: ["ui-pattern/data-tables", "ui-pattern/loading", "ui-pattern/notification-messaging", "foundation/content", "scenario/filter", "scenario/search"],
  examples: [
    { id: "first-use", file: "first-use.html", title: { vi: "Chưa có dữ liệu: tạo bản ghi đầu tiên", en: "Nothing yet: create the first record" }, kind: "do" },
    { id: "no-results", file: "no-results.html", title: { vi: "Lọc không ra kết quả: xoá bộ lọc", en: "No results: clear the filters" }, kind: "do" },
    { id: "load-failed", file: "load-failed.html", title: { vi: "Lỗi tải: thử lại", en: "Failed to load: retry" }, kind: "example" },
    { id: "bare-table", file: "bare-table.html", title: { vi: "Bảng trống không lời giải thích", en: "An empty table with no explanation" }, kind: "dont", breaks: [], why: { vi: "Người dùng không biết là chưa có dữ liệu, đang tải hay đã lỗi.", en: "People cannot tell whether there is no data, it is loading or it failed." } },
    { id: "no-next-step", file: "no-next-step.html", title: { vi: "Trạng thái trống không có hành động", en: "Empty state with no next action" }, kind: "dont", breaks: [], why: { vi: "Một câu \"Không có dữ liệu\" bỏ người dùng ở ngõ cụt.", en: "A bare \"No data\" leaves people at a dead end." } },
  ],
};
export default meta;
