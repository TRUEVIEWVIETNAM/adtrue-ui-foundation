import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "delete",
  kind: "scenario",
  title: "Delete",
  summary: { vi: "Xoá hoặc gỡ một bản ghi: đặt thao tác ở chỗ khó bấm nhầm, xác nhận khi hậu quả lớn, cho hoàn tác khi được.", en: "Delete or remove a record: keep the action hard to hit by accident, confirm when the impact is large, offer undo when possible." },
  components: ["confirm", "dialog", "dropdown-menu", "notification", "theme-icon", "button"],
  related: ["ui-pattern/notification-messaging", "scenario/edit", "foundation/content"],
  examples: [
    { id: "menu-danger-last", file: "menu-danger-last.html", title: { vi: "Thao tác xoá ở cuối menu, sau vạch ngăn", en: "Delete last in the menu, after a separator" }, kind: "do" },
    { id: "undo-trash", file: "undo-trash.html", title: { vi: "Báo kết quả kèm nút Hoàn tác", en: "Report the result with an Undo button" }, kind: "do" },
    { id: "vague-confirm", file: "vague-confirm.html", title: { vi: "\"Bạn có chắc chắn?\" với Có / Không", en: "\"Are you sure?\" with Yes / No" }, kind: "dont", breaks: [], why: { vi: "Hộp thoại không nói xoá gì và hậu quả ra sao, nên người dùng bấm \"Có\" theo thói quen.", en: "The dialog does not say what is deleted or what follows, so people press \"Yes\" out of habit." } },
    { id: "confirm-no-role", file: "confirm-no-role.html", title: { vi: "Hộp xác nhận thiếu role và tên", en: "Confirm without a role and a name" }, kind: "dont", breaks: ["AT-ARIA-01"], why: { vi: "Thiếu role=\"alertdialog\" và aria-labelledby, trình đọc màn hình không báo đây là câu hỏi cần trả lời.", en: "Without role=\"alertdialog\" and aria-labelledby, screen readers do not announce a question that needs an answer." } },
    { id: "remove-confirm", file: "remove-confirm.html", title: { vi: "Bước 1: xác nhận bỏ màn hình khỏi nhóm", en: "Step 1: confirm removing the screen from the group" }, kind: "example" },
    { id: "remove-undo", file: "remove-undo.html", title: { vi: "Bước 2: thông báo kèm Hoàn tác", en: "Step 2: notification with Undo" }, kind: "example" },
  ],
};
export default meta;
