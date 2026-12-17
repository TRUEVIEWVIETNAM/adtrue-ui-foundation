import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "common-actions",
  kind: "ui-pattern",
  title: "Common actions",
  summary: { vi: "Hành động nào là chính, đặt ở đâu, gọi tên gì: thứ bậc nút và bảng nhãn chuẩn cho 17 hành động hay gặp.", en: "Which action leads, where it sits and what it is called: button hierarchy and the standard labels of 17 common actions." },
  components: ["button", "icon-button", "button-group", "dropdown-menu", "form-actions", "page-header", "confirm", "popconfirm"],
  related: ["ui-pattern/forms", "ui-pattern/data-tables", "ui-pattern/overflow-content", "scenario/delete", "foundation/content"],
  examples: [
    { id: "dialog-actions", file: "dialog-actions.html", title: { vi: "Form: nút phụ trước, một nút chính sau, nhãn động từ + danh từ", en: "Form: secondary first, one primary last, verb + noun labels" }, kind: "do" },
    { id: "page-header-actions", file: "page-header-actions.html", title: { vi: "Page header: hai nút, phần còn lại vào menu, \"Xoá\" đứng cuối menu", en: "Page header: two buttons, the rest in a menu, delete last in it" }, kind: "do", interactive: true },
    { id: "remove-from-group", file: "remove-from-group.html", title: { vi: "Bỏ video khỏi playlist là \"Gỡ\" (icon x), không phải \"Xoá\"", en: "Taking a video out of a playlist is remove (x icon), not delete" }, kind: "do" },
    { id: "two-filled", file: "two-filled.html", title: { vi: "Hai nút filled trong một vùng", en: "Two filled buttons in one area" }, kind: "dont", breaks: [], why: { vi: "Không còn hành động nào là chính, người dùng phải đọc cả hai mới biết bấm gì.", en: "No action leads any more; people must read both to know which to press." } },
    { id: "delete-for-remove", file: "delete-for-remove.html", title: { vi: "\"Xoá\" màu danger để bỏ video khỏi playlist", en: "A danger delete button to take a video out of a playlist" }, kind: "dont", breaks: [], why: { vi: "Người dùng tưởng video sẽ mất khỏi thư viện nên ngại bấm, hoặc tưởng đã mất khi chỉ gỡ.", en: "People fear the video leaves the library, so they hesitate, or think it is gone when it was only removed." } },
    { id: "vague-labels", file: "vague-labels.html", title: { vi: "Nhãn \"OK\" / \"Không\"", en: "\"OK\" / \"Không\" labels" }, kind: "dont", breaks: [], why: { vi: "Nhãn không nói hành động, nên phải đọc lại câu hỏi mới biết nút làm gì.", en: "The label names no action, so people reread the question to know what the button does." } },
  ],
};
export default meta;
