import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "sign-in",
  kind: "scenario",
  title: "Sign in & authorize",
  summary: { vi: "Đăng nhập, xác thực bằng mã một lần và cho phép một ứng dụng truy cập tài khoản: ít bước, nói rõ, không lộ thông tin.", en: "Sign in, verify with a one-time code and let an app access the account: few steps, plain words, nothing leaked." },
  components: ["auth-layout", "form-field", "input", "pin-input", "alert", "list", "button"],
  related: ["ui-pattern/forms", "foundation/content", "scenario/create"],
  examples: [
    { id: "neutral-error", file: "neutral-error.html", title: { vi: "Lỗi đăng nhập không nói phần nào sai", en: "A sign-in error that does not say which part was wrong" }, kind: "do" },
    { id: "code-said-where", file: "code-said-where.html", title: { vi: "Nói mã đã gửi đi đâu và hết hạn khi nào", en: "Say where the code went and when it expires" }, kind: "do" },
    { id: "pin-no-label", file: "pin-no-label.html", title: { vi: "Ô mã không có nhãn", en: "A code field without a label" }, kind: "dont", breaks: ["AT-ARIA-01"], why: { vi: "Trình đọc màn hình không biết ô này nhận mã gì, và điện thoại không tự điền mã vì thiếu autocomplete=\"one-time-code\".", en: "Screen readers cannot tell what code the field takes, and phones do not autofill it without autocomplete=\"one-time-code\"." } },
    { id: "vague-consent", file: "vague-consent.html", title: { vi: "Trang cấp quyền không nói ứng dụng nào, quyền gì", en: "A consent page that names no app and no permission" }, kind: "dont", breaks: [], why: { vi: "Người dùng không thể quyết định khi không biết ai xin quyền và quyền gì, và không có cách từ chối.", en: "People cannot decide without knowing who asks and for what, and there is no way to refuse." } },
    { id: "signin", file: "signin.html", title: { vi: "Bước 1: đăng nhập AdTRUE ID", en: "Step 1: sign in to AdTRUE ID" }, kind: "example" },
    { id: "email-code", file: "email-code.html", title: { vi: "Bước 2: mã xác thực gửi qua email", en: "Step 2: verification code sent by email" }, kind: "example" },
    { id: "consent", file: "consent.html", title: { vi: "Bước 3: đồng ý cấp quyền cho ứng dụng", en: "Step 3: consent for an app" }, kind: "example" },
  ],
};
export default meta;
