import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "sidebar",
  "group": "navigation",
  "title": {
    "vi": "Thanh bên",
    "en": "Sidebar"
  },
  "summary": {
    "vi": "Thanh điều hướng chính màu navy, giữ nhận diện AdTRUE.",
    "en": "The navy main navigation that carries the AdTRUE identity."
  },
  "use": {
    "vi": [
      "Điều hướng chính của ứng dụng, đặt trong khung ứng dụng"
    ],
    "en": [
      "Main app navigation inside the app shell"
    ]
  },
  "avoid": {
    "vi": [
      "Menu phụ trong trang (dùng tabs hoặc danh sách)"
    ],
    "en": [
      "Secondary in-page menus (use tabs or a list)"
    ]
  },
  "root": "at-sidebar",
  "refs": { "ant": "Menu", "carbon": "UI shell left panel" },
  "elements": [
    "brand",
    "logo",
    "logo-mark",
    "nav",
    "section",
    "item",
    "label",
    "count",
    "group",
    "chevron",
    "sub",
    "subitem",
    "footer",
    "toggle",
    "tooltip",
    "close"
  ],
  "states": [
    { "id": "disabled", "attr": "aria-disabled", "values": ["true"], "meaning": "Cannot be used: aria-disabled=\"true\" and no href on a link (disabled on a button); muted, not-allowed, no hover" },
    {
      "id": "selected", "attr": "aria-current",
      "values": [
        "page"
      ],
      "meaning": "The active item"
    }
  ],
  "aria": [
    { "selector": ".at-sidebar__item[aria-disabled=\"true\"], .at-sidebar__subitem[aria-disabled=\"true\"]", "requires": ["role"], "forbids": ["href"], "message": "a disabled link has role=\"link\" (or its own role) and no href (state-debt §5)" },
    {
      "selector": ".at-sidebar",
      "requires": [
        "aria-label|aria-labelledby"
      ],
      "message": "sidebar needs an accessible name"
    },
    {
      "selector": ".at-sidebar__nav",
      "requires": [
        "aria-label|aria-labelledby"
      ],
      "message": "sidebar nav needs an accessible name"
    },
    {
      "selector": ".at-sidebar__logo",
      "requires": [
        "alt"
      ],
      "message": "logo needs alt text"
    },
    {
      "selector": ".at-sidebar__logo-mark",
      "requires": [
        "alt"
      ],
      "message": "logo mark needs alt text"
    },
    {
      "selector": ".at-sidebar__toggle",
      "requires": [
        "aria-label"
      ],
      "message": "sidebar toggle needs aria-label"
    }
  ],
  "parents": [],
  "noJs": "Fully static; on phones it opens through the app shell's :target link.",
  "a11y": [
    "Mark the active item with aria-current=\"page\".",
    "Section titles are plain text, not headings, so the nav stays one list for screen readers.",
    "Focus ring uses color-sidebar-focus-ring for contrast on navy.",
    "Groups are native <details>: the summary is keyboard-operable and announces expanded / collapsed. Mark the current subitem with aria-current=\"page\" and print `open` on its group.",
    "In the rail (collapsed sidebar) a group opens as a flyout on hover or focus; Esc closes it and returns focus to the group."
  ],
  "mistakes": [
    {
      "bad": "<a class=\"at-sidebar__item at-sidebar__item--active\">",
      "good": "<a class=\"at-sidebar__item\" aria-current=\"page\">",
      "why": "State lives in ARIA, not in classes."
    },
    {
      "bad": "A group as a button that toggles a hidden <div> with JavaScript",
      "good": "<details class=\"at-sidebar__group\" open><summary class=\"at-sidebar__item\">…</summary><ul class=\"at-sidebar__sub\">…</ul></details>",
      "why": "details works without JS, keeps its state on reload when the server prints open, and the shell turns it into a flyout in the rail."
    },
    {
      "bad": "A long at-sidebar__group inside at-sidebar__footer",
      "good": "Groups go in at-sidebar__nav; the footer holds one or two items",
      "why": "The footer does not scroll; an open group pushes the whole sidebar to scroll and the logo moves away."
    }
  ],
  "modifiers": [],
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
      "id": "groups",
      "title": {
        "vi": "Nhóm nhiều cấp",
        "en": "Groups"
      },
      "file": "groups.html"
    }
  ]
});
