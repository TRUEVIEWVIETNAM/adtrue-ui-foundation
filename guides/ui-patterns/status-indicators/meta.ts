import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "status-indicators",
  kind: "ui-pattern",
  title: "Status indicators",
  summary: { vi: "Chọn status dot, badge, alert hay inline loading; bảng trạng thái chuẩn của AdTRUE với màu và icon.", en: "Choosing a status dot, badge, alert or inline loading; AdTRUE's standard statuses with their colour and icon." },
  components: ["status-dot", "badge", "alert", "inline-loading"],
  related: ["ui-pattern/notification-messaging", "ui-pattern/loading", "ui-pattern/data-tables"],
  examples: [
    { id: "screen-status", file: "screen-status.html", title: { vi: "Trạng thái màn hình: status dot kèm chữ", en: "Screen status: status dot with text" }, kind: "do" },
    { id: "record-badges", file: "record-badges.html", title: { vi: "Trạng thái chiến dịch: badge", en: "Campaign status: badges" }, kind: "do" },
    { id: "page-alert", file: "page-alert.html", title: { vi: "Trạng thái cả trang: alert", en: "Whole-page status: alert" }, kind: "do" },
    { id: "inline-progress", file: "inline-progress.html", title: { vi: "Tiến trình một thao tác: inline loading", en: "Progress of one action: inline loading" }, kind: "example" },
    { id: "color-only", file: "color-only.html", title: { vi: "Chỉ có chấm màu, không có chữ", en: "Coloured dots with no text" }, kind: "dont", breaks: [], why: { vi: "Người mù màu và trình đọc màn hình không biết màn hình nào lỗi; chấm xanh và chấm đỏ trông như nhau.", en: "Colour-blind people and screen readers cannot tell which screen is failing; the green and red dots look alike." } },
    { id: "off-standard", file: "off-standard.html", title: { vi: "Màu tự chọn, lệch bảng chuẩn", en: "Ad-hoc colours, off the standard table" }, kind: "dont", breaks: [], why: { vi: "Primary trông như nút bấm, badge filled giành sự chú ý của hành động chính, và \"Đang phát\" màu vàng mâu thuẫn với mọi màn khác.", en: "Primary looks clickable, a filled badge steals attention from the main action, and a yellow \"Đang phát\" contradicts every other screen." } },
  ],
};
export default meta;
