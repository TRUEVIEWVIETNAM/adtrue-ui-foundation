import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "app-shell",
  "group": "layout",
  "title": {
    "vi": "Khung ứng dụng",
    "en": "App shell"
  },
  "summary": {
    "vi": "Khung trang gồm thanh bên navy, thanh trên và vùng nội dung. Tự thu thành rail ở tablet và thành drawer trên điện thoại.",
    "en": "Page frame with the navy sidebar, a top bar and the content area. Collapses to a rail on tablets and a drawer on phones."
  },
  "use": {
    "vi": [
      "Mọi trang quản trị đã đăng nhập",
      "Trang chat hoặc trang cần vừa màn hình (bản đồ, trình sửa): thêm at-shell--fit"
    ],
    "en": [
      "Every signed-in admin page",
      "Chat or full-height pages (map, editor): add at-shell--fit"
    ]
  },
  "avoid": {
    "vi": [
      "Trang đăng nhập, trang lỗi đứng riêng"
    ],
    "en": [
      "Sign-in and standalone error pages"
    ]
  },
  "root": "at-shell",
  "mantine": "core/app-shell",
  "elements": [
    "sidebar",
    "topbar",
    "main"
  ],
  "states": [
    {
      "id": "custom", "attr": "data-state",
      "values": [
        "open",
        "closed"
      ],
      "meaning": "Mobile drawer open (set by JS); without JS the sidebar opens via :target"
    },
    {
      "id": "custom", "attr": "data-collapsed",
      "values": [
        "true",
        "false"
      ],
      "meaning": "Desktop sidebar collapsed to rail (set by JS and persisted in localStorage \"at-sidebar-collapsed\"; set by server from cookie to prevent flicker; control with data-at-persist)"
    }
  ],
  "aria": [
    {
      "selector": ".at-shell__main",
      "requires": [
        "id"
      ],
      "message": "main content needs an id for skip links"
    }
  ],
  "behavior": "shell",
  "noJs": "Below 768px the menu link (href=\"#at-nav\") opens the sidebar via :target and the close link (href=\"#\") hides it. The desktop collapse toggle carries data-at-js-only hidden so it stays hidden without JS; if the server renders data-collapsed=\"true\" from a cookie, the rail layout applies immediately without flicker.",
  "a11y": [
    "The sidebar is an <aside> with aria-label; the menu link has an aria-label.",
    "On tablets and collapsed desktop rails, labels stay in the accessibility tree while visually hidden; @adtrue/js shows floating tooltips on hover and keyboard focus."
  ],
  "mistakes": [
    {
      "bad": "<div class=\"at-shell\"><div class=\"at-sidebar\">…</div><div>…</div></div>",
      "good": "<div class=\"at-shell\"><div class=\"at-shell__sidebar\"><aside class=\"at-sidebar\" id=\"at-nav\" aria-label=\"…\">…</aside></div><div class=\"at-shell__topbar\">…</div><main class=\"at-shell__main\" id=\"main\">…</main></div>",
      "why": "The shell grid places its __sidebar, __topbar and __main areas."
    },
    {
      "bad": "<div class=\"at-shell\">…<main class=\"at-shell__main\" id=\"main\"><div class=\"at-page-header\">…</div><section class=\"at-chat\">…</section></main></div>",
      "good": "<div class=\"at-shell at-shell--fit\">…<main class=\"at-shell__main\" id=\"main\"><div class=\"at-page-header\">…</div><section class=\"at-chat\">…</section></main></div>",
      "why": "Without --fit the chat overflows main by the page header height, the page scrolls and the sticky sidebar is pushed up."
    }
  ],
  "modifiers": [
    "fit",
    "bottom-nav"
  ],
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
