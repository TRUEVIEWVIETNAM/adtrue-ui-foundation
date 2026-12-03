import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "create",
  kind: "scenario",
  title: "Create",
  summary: { vi: "Tạo một bản ghi mới: mở form, điền, kiểm tra, lưu và đưa người dùng tới bản ghi vừa tạo.", en: "Create a new record: open the form, fill it in, validate, save and land on the new record." },
  components: ["page-header", "card", "form-field", "input", "number-input", "date-range-picker", "multi-select", "button", "stack"],
  related: ["ui-pattern/forms", "ui-pattern/saving", "scenario/edit", "foundation/content"],
  examples: [
    { id: "error-says-what", file: "error-says-what.html", title: { vi: "Lỗi nói việc cần làm, gắn vào ô", en: "The error says what to do, tied to the field" }, kind: "do" },
    { id: "one-primary", file: "one-primary.html", title: { vi: "Một nút chính, các lựa chọn khác nhẹ hơn", en: "One primary button, other choices lighter" }, kind: "do" },
    { id: "placeholder-label", file: "placeholder-label.html", title: { vi: "Placeholder thay nhãn", en: "Placeholder as label" }, kind: "dont", breaks: ["AT-ARIA-01"], why: { vi: "Placeholder biến mất khi gõ, người dùng quên ô này để làm gì và trình đọc màn hình không có tên ô.", en: "The placeholder disappears while typing, so people forget what the field is for and screen readers get no name." } },
    { id: "disabled-submit", file: "disabled-submit.html", title: { vi: "Khoá nút Tạo cho tới khi form hợp lệ", en: "Submit disabled until the form is valid" }, kind: "dont", breaks: [], why: { vi: "Nút bị khoá không nói thiếu gì, người dùng không biết phải sửa ô nào.", en: "A disabled button does not say what is missing, so people cannot tell which field to fix." } },
    { id: "campaign-form", file: "campaign-form.html", title: { vi: "Tạo chiến dịch DOOH", en: "Create a DOOH campaign" }, kind: "example" },
  ],
};
export default meta;
