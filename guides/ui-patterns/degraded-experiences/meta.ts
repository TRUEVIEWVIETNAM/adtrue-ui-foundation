import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "degraded-experiences",
  kind: "ui-pattern",
  title: "Degraded experiences",
  summary: { vi: "Chạy được khi không có JavaScript, mất mạng, thiếu quyền hoặc thiếu một phần dữ liệu.", en: "Working without JavaScript, offline, without permission or with partial data." },
  components: ["app-shell", "dropdown-menu", "tabs", "dialog", "alert", "error-page", "stat-strip", "button"],
  related: ["foundation/principles", "ui-pattern/navigation", "ui-pattern/notification-messaging", "ui-pattern/empty-states", "ui-pattern/loading", "ui-pattern/saving"],
  examples: [
    { id: "details-menu", file: "details-menu.html", title: { vi: "Menu dùng details", en: "Menu built on details" }, kind: "do" },
    { id: "link-tabs", file: "link-tabs.html", title: { vi: "Tab là link", en: "Tabs as links" }, kind: "do" },
    { id: "js-only-control", file: "js-only-control.html", title: { vi: "Nút chỉ chạy với JS được ẩn khi không có JS", en: "A JS-only control hidden without JS" }, kind: "do" },
    { id: "offline", file: "offline.html", title: { vi: "Mất mạng", en: "Offline" }, kind: "example" },
    { id: "forbidden", file: "forbidden.html", title: { vi: "Thiếu quyền: trang 403", en: "No permission: 403 page" }, kind: "example" },
    { id: "partial-data", file: "partial-data.html", title: { vi: "Thiếu một phần dữ liệu", en: "Partial data" }, kind: "example" },
    { id: "js-only-visible", file: "js-only-visible.html", title: { vi: "Nút cần JS hiện ra khi không có JS", en: "JS-dependent buttons shown without JS" }, kind: "dont", breaks: [], why: { vi: "Không có JS, nút vẫn hiện nhưng bấm không làm gì.", en: "Without JS the buttons are visible but do nothing." } },
    { id: "button-tabs", file: "button-tabs.html", title: { vi: "Tab là nút, không có đường dẫn", en: "Tabs as buttons with no URL" }, kind: "dont", breaks: ["AT-ARIA-01"], why: { vi: "Không có JS, các tab khác không bao giờ mở được, và không chia sẻ được link tới một tab.", en: "Without JS the other tabs never open, and no tab can be linked to." } },
  ],
};
export default meta;
