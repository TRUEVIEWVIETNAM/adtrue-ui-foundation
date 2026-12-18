import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "dialogs",
  kind: "ui-pattern",
  title: "Dialogs",
  summary: { vi: "Chọn đúng lớp phủ (confirm, popconfirm, dialog, drawer, right panel, popover) và cách mở, đóng, đặt nút cho từng loại.", en: "Pick the right overlay (confirm, popconfirm, dialog, drawer, right panel, popover) and how each one opens, closes and lays out its buttons." },
  components: ["dialog", "drawer", "confirm", "popconfirm", "popover", "toggletip", "app-shell"],
  related: ["ui-pattern/common-actions", "ui-pattern/forms", "ui-pattern/progressive-disclosure", "scenario/delete", "scenario/edit"],
  examples: [
    { id: "confirm-delete", file: "confirm-delete.html", title: { vi: "Xoá vĩnh viễn: confirm nói rõ cái gì mất, focus vào \"Huỷ\"", en: "Permanent delete: a confirm that names what goes, focus on \"Huỷ\"" }, kind: "do", interactive: true },
    { id: "popconfirm-remove", file: "popconfirm-remove.html", title: { vi: "Gỡ khỏi playlist: popconfirm ngay cạnh nút", en: "Remove from a playlist: a popconfirm next to the button" }, kind: "do", interactive: true },
    { id: "dialog-add", file: "dialog-add.html", title: { vi: "Việc ngắn hai trường: dialog md, tiêu đề trùng nhãn nút", en: "A short two-field task: an md dialog titled like its button" }, kind: "do", interactive: true },
    { id: "drawer-detail", file: "drawer-detail.html", title: { vi: "Form dài hơn: drawer, danh sách vẫn ở phía sau", en: "A longer form: a drawer, with the list still behind it" }, kind: "do", interactive: true },
    { id: "nested-dialog", file: "nested-dialog.html", title: { vi: "Dialog mở thêm một dialog", en: "A dialog that opens another dialog" }, kind: "dont", breaks: [], interactive: true, why: { vi: "Hai lớp phủ chồng nhau: người dùng mất dấu mình đang ở đâu, Esc đóng lớp nào cũng không rõ. Chọn playlist ngay trong form (combobox, multi-select) hoặc chuyển cả việc sang trang riêng.", en: "Two stacked overlays: people lose track of where they are, and which one Esc closes is unclear. Pick the playlist inside the form (combobox, multi-select) or move the task to its own page." } },
    { id: "long-form-sm", file: "long-form-sm.html", title: { vi: "Form 12 trường trong dialog sm", en: "A 12-field form in an sm dialog" }, kind: "dont", breaks: [], interactive: true, why: { vi: "Dialog hẹp phải cuộn mãi, nút Lưu khuất khỏi tầm mắt và danh sách phía sau bị che hết. Form dài dùng drawer hoặc trang riêng.", en: "The narrow dialog scrolls on and on, the save button is out of sight and the list behind is hidden. Long forms go in a drawer or a page." } },
    { id: "popconfirm-delete", file: "popconfirm-delete.html", title: { vi: "Xoá vĩnh viễn chỉ bằng popconfirm", en: "Permanent delete with only a popconfirm" }, kind: "dont", breaks: [], interactive: true, why: { vi: "Popconfirm nhỏ, dễ bấm qua và không có chỗ nói cái gì mất. Việc không hoàn tác được dùng confirm, nêu tên đối tượng và hậu quả.", en: "A popconfirm is small, easy to click through and has no room to say what goes. Actions that cannot be undone use a confirm that names the item and the consequence." } },
  ],
};
export default meta;
