import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "auth-layout",
  "group": "layout",
  "title": {
    "vi": "Khung đăng nhập",
    "en": "Auth layout"
  },
  "summary": {
    "vi": "Trang đăng nhập: khối thương hiệu navy bên trái, form ở giữa cột phải; trên điện thoại khối thương hiệu thu thành dải trên cùng.",
    "en": "Sign-in page: navy brand panel on the left, the form centred on the right; on phones the brand panel becomes a top strip."
  },
  "use": {
    "vi": [
      "Đăng nhập, quên mật khẩu, đặt lại mật khẩu, chọn công ty sau đăng nhập"
    ],
    "en": [
      "Sign in, forgotten password, password reset, choosing a company after sign-in"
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
  "noJs": "Fully static; the form posts normally.",
  "a11y": [
    "Put the page's <main> around .at-auth__main (or make .at-auth__main the <main>); the brand panel is decoration around the logo's alt text.",
    "The card title is the page's h1.",
    "Inputs use autocomplete=\"username\" / \"current-password\"."
  ],
  "elements": [
    "brand",
    "brand-logo",
    "pitch",
    "main",
    "card",
    "title",
    "form",
    "foot"
  ],
  "mistakes": [
    {
      "bad": "<div class=\"at-auth__brand\" style=\"background: linear-gradient(...)\">",
      "good": "<div class=\"at-auth__brand\">",
      "why": "The brand panel is flat navy; gradients are only allowed inside the logo."
    }
  ],
  "modifiers": [],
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
