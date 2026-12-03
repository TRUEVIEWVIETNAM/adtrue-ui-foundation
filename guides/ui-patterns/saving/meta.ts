import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "saving",
  kind: "ui-pattern",
  title: "Saving",
  summary: { vi: "Lưu bằng nút hay tự lưu; trạng thái đang lưu, đã lưu, lỗi; rời trang khi chưa lưu.", en: "Explicit save or autosave; saving, saved and failed states; leaving with unsaved changes." },
  components: ["button", "stack", "status-dot", "alert", "toast", "icon-button"],
  related: ["ui-pattern/forms", "ui-pattern/loading", "ui-pattern/notification-messaging", "scenario/create", "scenario/edit"],
  examples: [
    { id: "save-busy", file: "save-busy.html", title: { vi: "Nút lưu đang bận", en: "Save button while saving" }, kind: "do" },
    { id: "saved-alert", file: "saved-alert.html", title: { vi: "Đã lưu: alert trên trang sau khi chuyển hướng", en: "Saved: in-page alert after the redirect" }, kind: "do" },
    { id: "save-failed", file: "save-failed.html", title: { vi: "Lưu lỗi, có nút thử lại", en: "Save failed, with a retry" }, kind: "do" },
    { id: "autosave-status", file: "autosave-status.html", title: { vi: "Trạng thái tự lưu: đã lưu, đang lưu, lỗi", en: "Autosave status: saved, saving, failed" }, kind: "do" },
    { id: "saved-toast", file: "saved-toast.html", title: { vi: "Toast xác nhận một thay đổi nhỏ", en: "Toast confirming a small change" }, kind: "example" },
    { id: "busy-no-label", file: "busy-no-label.html", title: { vi: "Nút đang bận mất nhãn", en: "Busy button that loses its label" }, kind: "dont", breaks: ["AT-ARIA-01"], why: { vi: "Nhãn biến thành dấu ba chấm nên không ai biết việc gì đang chạy, và trình đọc màn hình không được báo.", en: "The label turns into an ellipsis so nobody knows what is running, and screen readers are not told." } },
    { id: "toast-error", file: "toast-error.html", title: { vi: "Lỗi lưu trong toast tự ẩn", en: "Save error in an auto-hiding toast" }, kind: "dont", breaks: [], why: { vi: "Toast tự ẩn sau 5 giây, câu lỗi không nói lưu gì, vì sao, làm gì tiếp, và không có nút thử lại.", en: "The toast hides after 5 seconds, and the message says nothing about what failed, why or what to do, with no retry." } },
  ],
};
export default meta;
