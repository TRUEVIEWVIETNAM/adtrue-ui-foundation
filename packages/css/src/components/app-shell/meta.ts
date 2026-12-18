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
      "Trang chat hoặc trang cần vừa màn hình (bản đồ, trình sửa): thêm at-shell--fit",
      "Nội dung mở khi cần bên cạnh trang (trợ lý, chi tiết, trợ giúp): thêm right panel (at-shell__panel)"
    ],
    "en": [
      "Every signed-in admin page",
      "Chat or full-height pages (map, editor): add at-shell--fit",
      "Content opened on demand next to the page (assistant, details, help): add the right panel (at-shell__panel)"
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
  "refs": { "ant": "Layout", "carbon": "UI shell right panel" },
  "mantine": "core/app-shell",
  "elements": [
    "sidebar",
    "topbar",
    "main",
    "panel",
    "panel-head",
    "panel-title",
    "panel-body"
  ],
  "extraClasses": [
    "at-shell__panel--wide"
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
    },
    {
      "id": "custom", "attr": "data-panel",
      "values": ["open", "closed"],
      "meaning": "Right panel open (set by JS, or by the server to render it open; persisted under \"at-panel:<key>\" with data-at-persist on the panel); without JS the panel opens via :target"
    }
  ],
  "aria": [
    {
      "selector": ".at-shell__panel",
      "requires": ["aria-labelledby|aria-label"],
      "message": "The right panel needs a name: aria-labelledby on its title."
    },
    {
      "selector": "[data-at-panel-toggle]",
      "requires": ["aria-controls", "aria-label|aria-labelledby"],
      "message": "A right panel toggle needs aria-controls on the panel and a name."
    },
    {
      "selector": ".at-shell__main",
      "requires": [
        "id"
      ],
      "message": "main content needs an id for skip links"
    }
  ],
  "behavior": "shell",
  "noJs": "Below 768px the menu link (href=\"#at-nav\") opens the sidebar via :target and the close link (href=\"#\") hides it. The desktop collapse toggle carries data-at-js-only hidden so it stays hidden without JS; if the server renders data-collapsed=\"true\" from a cookie, the rail layout applies immediately without flicker. The right panel opens by :target from its toggle (href=\"#at-panel\") and its close link (href=\"#\") hides it.",
  "a11y": [
    "The sidebar is an <aside> with aria-label; the menu link has an aria-label.",
    "The right panel is an <aside> named by its title; its toggle has aria-controls and aria-expanded. Opening moves focus to the title, Esc closes it and returns focus to the toggle. Focus is trapped only below 768px, where the panel covers the screen.",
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
    },
    {
      "id": "panel",
      "title": {
        "vi": "Right panel",
        "en": "Right panel"
      },
      "file": "panel.html",
      "interactive": true
    }
  ]
});
