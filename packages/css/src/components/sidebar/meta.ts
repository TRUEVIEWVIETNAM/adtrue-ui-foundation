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
  "elements": [
    "brand",
    "logo",
    "logo-mark",
    "nav",
    "section",
    "item",
    "label",
    "count",
    "footer",
    "toggle",
    "tooltip",
    "close"
  ],
  "states": [
    {
      "attr": "aria-current",
      "values": [
        "page"
      ],
      "meaning": "The active item"
    }
  ],
  "aria": [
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
    "Focus ring uses color-sidebar-focus-ring for contrast on navy."
  ],
  "mistakes": [
    {
      "bad": "<a class=\"at-sidebar__item at-sidebar__item--active\">",
      "good": "<a class=\"at-sidebar__item\" aria-current=\"page\">",
      "why": "State lives in ARIA, not in classes."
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
    }
  ]
});
