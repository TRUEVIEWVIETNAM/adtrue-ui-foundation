import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "auth-layout",
  "group": "layout",
  "title": {
    "vi": "Khung đăng nhập",
    "en": "Auth layout"
  },
  "summary": {
    "vi": "Trang đăng nhập: khối thương hiệu navy bên trái (nhãn, câu chào, ô minh hoạ), form trong thẻ có viền ở giữa cột phải, kèm nút đăng nhập bằng AdTRUE ID; trên điện thoại khối thương hiệu thu thành dải trên cùng.",
    "en": "Sign-in page: navy brand panel on the left (label, greeting, showcase tiles), the form in a bordered card centred on the right, with a sign-in-with-AdTRUE-ID button; on phones the brand panel becomes a top strip."
  },
  "use": {
    "vi": [
      "Đăng nhập, quên mật khẩu, đặt lại mật khẩu, chọn công ty sau đăng nhập",
      "Dịch vụ chỉ đăng nhập qua AdTRUE ID (ví dụ \"Chỉ AdTRUE ID\")"
    ],
    "en": [
      "Sign in, forgotten password, password reset, choosing a company after sign-in",
      "Services that sign in only through AdTRUE ID (example \"AdTRUE ID only\")"
    ]
  },
  "avoid": {
    "vi": [
      "Trang bên trong ứng dụng (dùng app shell)"
    ],
    "en": [
      "Pages inside the app (use app shell)"
    ]
  },
  "root": "at-auth",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Bố cục màn đăng nhập của AdTRUE; Ant và Carbon không có.", "en": "The AdTRUE sign-in layout; Ant and Carbon have none." } },
  "noJs": "Fully static; the form posts normally.",
  "a11y": [
    "Put the page's <main> around .at-auth__main (or make .at-auth__main the <main>); the brand panel is decoration around the logo's alt text.",
    "The card title is the page's h1.",
    "Inputs use autocomplete=\"username\" / \"current-password\".",
    "at-auth__headline is a paragraph, not a heading; the card title stays the page's h1.",
    "The AdTRUE ID button is a link (<a class=\"at-btn\">) to the identity provider, outside the password form."
  ],
  "elements": [
    "brand",
    "brand-logo",
    "pitch",
    "main",
    "card",
    "title",
    "form",
    "foot",
    "eyebrow",
    "headline",
    "showcase",
    "tile",
    "desc",
    "row",
    "note",
    "legal"
  ],
  "mistakes": [
    {
      "bad": "<div class=\"at-auth__brand\" style=\"background: linear-gradient(...)\">",
      "good": "<div class=\"at-auth__brand\">",
      "why": "The brand panel is flat navy; gradients are only allowed inside the logo."
    },
    {
      "bad": "<form class=\"at-auth__form\">…<button class=\"at-btn\" type=\"submit\">Đăng nhập bằng AdTRUE ID</button></form>",
      "good": "</form><div class=\"at-divider__label\">hoặc</div><a class=\"at-btn at-btn--block\" href=\"…\">Đăng nhập bằng AdTRUE ID</a>",
      "why": "AdTRUE ID sign-in is a redirect to the identity provider, not a submit of the password form."
    },
    {
      "bad": "<div class=\"at-auth__card\">…<input class=\"at-input\">…<button class=\"at-btn at-btn--filled at-btn--block\">",
      "good": "<div class=\"at-auth__card\">…<input class=\"at-input at-input--lg\">…<button class=\"at-btn at-btn--filled at-btn--lg at-btn--block\">",
      "why": "Sign-in controls are large (44px): every input and button in the card takes the lg size, and so does the card's theme icon (at-theme-icon--lg)."
    }
  ],
  "modifiers": [],
  "extraClasses": [
    "at-auth__tile--subtle"
  ],
  "states": [],
  "aria": [],
  "parents": [],
  "examples": [
    {
      "id": "basic",
      "title": {
        "vi": "Cơ bản",
        "en": "Basic"
      },
      "file": "basic.html"
    },
    {
      "id": "states",
      "title": {
        "vi": "Trạng thái",
        "en": "States"
      },
      "file": "states.html"
    },
    {
      "id": "adtrue-id",
      "title": {
        "vi": "Chỉ AdTRUE ID",
        "en": "AdTRUE ID only"
      },
      "file": "adtrue-id.html"
    },
    {
      "id": "longtext",
      "title": {
        "vi": "Chữ dài",
        "en": "Long text"
      },
      "file": "longtext.html",
      "longText": true
    }
  ]
});
