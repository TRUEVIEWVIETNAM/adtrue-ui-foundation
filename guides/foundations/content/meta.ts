import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "content",
  kind: "foundation",
  title: "Content",
  summary: {
    vi: "Văn phong và định dạng: xưng hô, nút, câu lỗi, số, ngày, giờ, tiền, đơn vị, viết hoa.",
    en: "Voice and formatting: address, buttons, error messages, numbers, dates, times, money, units, capitalisation.",
  },
  components: ["button", "form-field", "input", "description-list", "ai-label"],
  related: ["foundation/principles", "ui-pattern/forms", "ui-pattern/notification-messaging", "ui-pattern/empty-states"],
  examples: [
    { id: "button-verbs", file: "button-verbs.html", title: { vi: "Nút là động từ", en: "Buttons are verbs" }, kind: "do" },
    {
      id: "button-wordy", file: "button-wordy.html", title: { vi: "Nút là cả một câu", en: "A button that is a whole sentence" }, kind: "dont", breaks: [],
      why: { vi: "Nhãn dài, có đại từ và \"bấm vào đây\" che mất việc nút sẽ làm; \"OK\" không nói gì cả.", en: "A long label with a pronoun and \"click here\" hides what the button does; \"OK\" says nothing at all." },
    },
    { id: "formatted-values", file: "formatted-values.html", title: { vi: "Số, tiền, ngày, giờ theo quy ước", en: "Numbers, money, dates and times by the convention" }, kind: "do" },
    {
      id: "formatted-mixed", file: "formatted-mixed.html", title: { vi: "Định dạng lẫn lộn", en: "Mixed formats" }, kind: "dont", breaks: [],
      why: { vi: "Dấu phẩy nghìn, ngày ISO và giờ AM/PM theo kiểu Anh làm người đọc Việt hiểu sai số và ngày.", en: "Comma thousands, ISO dates and AM/PM times are English conventions that make Vietnamese readers misread numbers and dates." },
    },
    { id: "error-action", file: "error-action.html", title: { vi: "Câu lỗi nói việc cần làm", en: "An error that says what to do" }, kind: "do" },
    {
      id: "error-blame", file: "error-blame.html", title: { vi: "Câu lỗi đổ lỗi", en: "An error that blames" }, kind: "dont", breaks: [],
      why: { vi: "Câu lỗi không nói phải sửa gì, có đại từ \"quý khách\" và dấu chấm than làm người dùng thấy bị trách.", en: "The message does not say what to fix, and the pronoun and exclamation mark make people feel blamed." },
    },
  ],
};
export default meta;
