import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "edit",
  kind: "scenario",
  title: "Edit",
  summary: { vi: "Sửa một bản ghi đã có: thấy giá trị hiện tại, biết thay đổi ảnh hưởng tới đâu, lưu hoặc huỷ.", en: "Change an existing record: see the current values, know what a change affects, save or discard." },
  components: ["page-header", "card", "list", "icon-button", "alert", "form-field", "input", "button", "stack"],
  related: ["ui-pattern/forms", "ui-pattern/saving", "scenario/create", "scenario/delete"],
  examples: [
    { id: "prefilled", file: "prefilled.html", title: { vi: "Ô điền sẵn giá trị hiện tại", en: "Fields prefilled with the current value" }, kind: "do" },
    { id: "scope-said", file: "scope-said.html", title: { vi: "Nói trước thay đổi ảnh hưởng tới đâu", en: "Say what the change affects before saving" }, kind: "do" },
    { id: "icon-no-label", file: "icon-no-label.html", title: { vi: "Nút sắp xếp chỉ có icon, không có tên", en: "Reorder buttons with an icon and no name" }, kind: "dont", breaks: ["AT-ARIA-01"], why: { vi: "Trình đọc màn hình chỉ đọc \"nút\", không biết nút đưa video nào đi đâu.", en: "Screen readers announce only \"button\", not which video moves where." } },
    { id: "vague-save", file: "vague-save.html", title: { vi: "\"OK\" và hai nút filled", en: "\"OK\" and two filled buttons" }, kind: "dont", breaks: [], why: { vi: "\"OK\" không nói sẽ lưu gì, và nút Huỷ filled đỏ kéo mắt khỏi hành động chính.", en: "\"OK\" does not say what is saved, and a filled red Cancel pulls the eye away from the main action." } },
    { id: "playlist-editor", file: "playlist-editor.html", title: { vi: "Sửa playlist của một màn hình", en: "Edit the playlist of one screen" }, kind: "example" },
  ],
};
export default meta;
