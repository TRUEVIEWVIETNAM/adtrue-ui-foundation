import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "loading",
  kind: "ui-pattern",
  title: "Loading",
  summary: { vi: "Skeleton, spinner, loading overlay hay progress, chọn theo thời gian chờ và việc đang làm.", en: "Skeleton, spinner, loading overlay or progress, chosen by the wait and the work." },
  components: ["skeleton", "spinner", "button", "loading-overlay", "progress", "card", "stack"],
  related: ["ui-pattern/saving", "ui-pattern/data-tables", "ui-pattern/degraded-experiences", "ui-pattern/empty-states"],
  examples: [
    { id: "skeleton-list", file: "skeleton-list.html", title: { vi: "Skeleton khi tải lần đầu", en: "Skeleton on first load" }, kind: "do" },
    { id: "busy-button", file: "busy-button.html", title: { vi: "Nút đang bận", en: "Busy button" }, kind: "do" },
    { id: "overlay-reload", file: "overlay-reload.html", title: { vi: "Loading overlay khi tải lại một vùng", en: "Loading overlay while a region reloads" }, kind: "do" },
    { id: "progress-upload", file: "progress-upload.html", title: { vi: "Progress cho việc dài biết trước độ dài", en: "Progress for long work of known length" }, kind: "do" },
    { id: "page-spinner", file: "page-spinner.html", title: { vi: "Spinner thay cả trang", en: "A spinner instead of the whole page" }, kind: "dont", breaks: [], why: { vi: "Trang trắng với một vòng quay không cho biết sắp hiện gì, và khi nội dung đổ về thì bố cục nhảy.", en: "A blank page with a spinner says nothing about what is coming, and the layout jumps when the content arrives." } },
    { id: "skeleton-unnamed", file: "skeleton-unnamed.html", title: { vi: "Skeleton không có tên và aria-busy", en: "Skeleton without a name or aria-busy" }, kind: "dont", breaks: ["AT-ARIA-01"], why: { vi: "Trình đọc màn hình không biết vùng này đang tải, chỉ gặp một khối trống.", en: "Screen readers are not told the region is loading and meet an empty block." } },
  ],
};
export default meta;
