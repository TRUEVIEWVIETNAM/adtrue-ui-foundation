import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "color-scheme",
  "group": "navigation",
  "title": {
    "vi": "Chọn giao diện sáng / tối",
    "en": "Color scheme toggle"
  },
  "summary": {
    "vi": "Nút trên topbar mở menu Sáng / Tối / Theo hệ thống; nhớ lựa chọn bằng localStorage và cookie.",
    "en": "Topbar button opening a Light / Dark / System menu; remembers the choice in localStorage and a cookie."
  },
  "use": {
    "vi": [
      "Mọi app có topbar: đặt ngay trước menu tài khoản",
      "Nạp adtrue-scheme.js trong <head> (không defer) ở mọi trang, kể cả trang đăng nhập, để không chớp màu"
    ],
    "en": [
      "Every app with a topbar: place it right before the account menu",
      "Load adtrue-scheme.js in <head> (no defer) on every page, sign-in pages included, so the page never flashes the other scheme"
    ]
  },
  "avoid": {
    "vi": [
      "Tự viết nút đổi data-theme hoặc dùng Switch hai trạng thái (mất chế độ Theo hệ thống)",
      "Đặt trong trang cài đặt thay cho topbar"
    ],
    "en": [
      "Hand-rolled data-theme buttons or a two-state Switch (loses the System option)",
      "Burying it in a settings page instead of the topbar"
    ]
  },
  "root": "at-scheme",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Nút đổi Sáng / Tối / Theo hệ thống trên topbar; Ant và Carbon để việc này cho ứng dụng.", "en": "Light / Dark / System switch on the topbar; Ant and Carbon leave it to the app." } },
  "mantine": "theming/color-schemes",
  "modifiers": [],
  "elements": [
    "icon",
    "check"
  ],
  "extraClasses": [
    "at-scheme__icon--light",
    "at-scheme__icon--dark",
    "at-scheme__icon--system"
  ],
  "stateExemptions": [{ "id": "disabled", "reason": {"vi": "Đổi giao diện sáng/tối luôn dùng được; không có trường hợp khoá.", "en": "Switching light / dark is always available; there is no locked case."} }],
  "states": [
    {
      "id": "custom", "attr": "data-scheme",
      "values": [
        "light",
        "dark",
        "system"
      ],
      "meaning": "Scheme the user picked, set on the root by JS; the trigger shows its icon"
    },
    {
      "id": "selected", "attr": "aria-checked",
      "values": [
        "true",
        "false"
      ],
      "meaning": "Set on each menuitemradio by JS"
    }
  ],
  "aria": [
    {
      "selector": "[data-at-scheme-value]",
      "requires": [
        "role",
        "aria-checked"
      ],
      "message": "scheme items need role=menuitemradio and aria-checked"
    }
  ],
  "parents": [],
  "behavior": "scheme",
  "noJs": "The toggle carries data-at-js-only hidden: without JS it stays hidden and the page follows prefers-color-scheme (or the data-theme the server rendered from the at-color-scheme cookie). Once adtrue-scheme.js has run (it marks <html> with data-at-scheme-script), the hidden toggle keeps its slot (visibility: hidden) so the topbar does not shift when adtrue.js reveals it. adtrue-scheme.js in <head> applies the stored choice before the first paint; with JS, picking an item sets data-theme on <html> (System removes it), stores it in localStorage and the at-color-scheme cookie (one year, Path=/, SameSite=Lax) and fires at:change { value } on the root and at:schemechange on document. Code can call setColorScheme(\"light\" | \"dark\" | \"system\") and getColorScheme() from @adtrue/js (AdtrueUI.setColorScheme without a bundler). @adtrue/js also applies the stored choice if the head script is missing, renews the cookie, and follows choices made in other tabs (at:schemechange), with or without a toggle on the page. A page that drives data-theme itself (a docs site) puts data-at-scheme-manual on <html> so none of this touches it.",
  "a11y": [
    "Built on the dropdown menu: Arrow keys, Home/End and Esc work as in any menu.",
    "Items are menuitemradio with aria-checked; the trigger has a visible icon and an aria-label (\"Giao diện\") that JS extends with the current choice (\"Giao diện: Tối\"), taken from the checked item's text."
  ],
  "mistakes": [
    {
      "bad": "<button class=\"at-topbar__action\" onclick=\"document.documentElement.dataset.theme='dark'\" aria-label=\"Tối\">…</button>",
      "good": "<details class=\"at-menu at-menu--end at-scheme\" data-at-menu data-at-scheme data-at-js-only hidden>…</details>",
      "why": "A hand-rolled button forgets the choice, flashes on reload and drops the System option; the color scheme toggle stores it and syncs every tab."
    },
    {
      "bad": "<script src=\"/adtrue-ui/adtrue-scheme.js\" defer></script>",
      "good": "<script src=\"/adtrue-ui/adtrue-scheme.js\"></script> <!-- in <head>, before the stylesheets paint -->",
      "why": "Deferred, the script runs after the first paint and the page flashes the other scheme."
    }
  ],
  "examples": [
    {
      "id": "basic",
      "title": {
        "vi": "Trên topbar",
        "en": "In the topbar"
      },
      "file": "basic.html",
      "interactive": true
    },
    {
      "id": "states",
      "title": {
        "vi": "Menu mở",
        "en": "Menu open"
      },
      "file": "states.html",
      "interactive": true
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
