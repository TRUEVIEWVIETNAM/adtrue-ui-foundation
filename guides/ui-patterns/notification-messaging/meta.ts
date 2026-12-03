import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "notification-messaging",
  kind: "ui-pattern",
  title: "Notification messaging",
  summary: { vi: "Chọn giữa alert trong trang, notification/toast tạm thời và dialog chặn; mức độ màu và cách viết.", en: "Choosing between in-page alert, temporary notification/toast and blocking dialog; severity colours and wording." },
  components: ["alert", "toast", "notification", "confirm", "dialog"],
  related: ["ui-pattern/saving", "ui-pattern/empty-states", "foundation/content", "scenario/delete"],
  examples: [
    { id: "severities", file: "severities.html", title: { vi: "Bốn mức độ", en: "Four severities" }, kind: "example" },
    { id: "page-alert", file: "page-alert.html", title: { vi: "Alert về trang đang xem", en: "Alert about the current page" }, kind: "do" },
    { id: "toast-result", file: "toast-result.html", title: { vi: "Toast báo kết quả, có hoàn tác", en: "Toast with the result and undo" }, kind: "do" },
    { id: "confirm-blocking", file: "confirm-blocking.html", title: { vi: "Hỏi xác nhận trước việc không quay lại được", en: "Confirm before something that cannot be undone" }, kind: "do" },
    { id: "toast-stack", file: "toast-stack.html", title: { vi: "Chồng nhiều toast", en: "A stack of toasts" }, kind: "dont", breaks: [], why: { vi: "Năm toast che nội dung, và lỗi duy nhất bị lẫn giữa các thông báo thành công.", en: "Five toasts cover the content, and the one error is lost among the successes." } },
    { id: "vague-error", file: "vague-error.html", title: { vi: "Lỗi không nói gì", en: "An error that says nothing" }, kind: "dont", breaks: [], why: { vi: "Người dùng không biết chuyện gì xảy ra và phải làm gì.", en: "People learn neither what happened nor what to do." } },
    { id: "alert-no-role", file: "alert-no-role.html", title: { vi: "Alert thiếu role", en: "Alert without a role" }, kind: "dont", breaks: ["AT-ARIA-01"], why: { vi: "Trình đọc màn hình không đọc lỗi khi nó xuất hiện.", en: "Screen readers do not announce the error when it appears." } },
  ],
};
export default meta;
