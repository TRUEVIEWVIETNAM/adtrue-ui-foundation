import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "dropdown-menu",
  "group": "navigation",
  "title": {
    "vi": "Menu thả xuống",
    "en": "Dropdown menu"
  },
  "summary": {
    "vi": "Danh sách thao tác mở từ một nút; dùng <details> nên chạy cả khi không có JS.",
    "en": "A list of actions opened from a button; built on <details> so it works without JS."
  },
  "use": {
    "vi": [
      "Nhiều thao tác phụ cho một đối tượng"
    ],
    "en": [
      "Several secondary actions for one item"
    ]
  },
  "avoid": {
    "vi": [
      "Chọn giá trị trong form (dùng select / combobox)"
    ],
    "en": [
      "Choosing a form value (use select / combobox)"
    ]
  },
  "root": "at-menu",
  "refs": { "ant": "Dropdown", "carbon": ["Menu", "Menu buttons", "Overflow menu"] },
  "mantine": "core/menu",
  "a11y": [
    "Arrow Up/Down, Home/End and type-ahead move between items; Esc closes and returns focus to the trigger."
  ],
  "modifiers": [
    "end"
  ],
  "elements": [
    "trigger",
    "content",
    "item",
    "label",
    "separator",
    "check"
  ],
  "extraClasses": [
    "at-menu__item--danger"
  ],
  "states": [
    { "id": "selected", "attr": "aria-checked", "values": ["true"], "meaning": "menuitemcheckbox / menuitemradio that is on: a check mark (at-menu__check) at the end" },
    { "id": "disabled", "attr": "aria-disabled", "values": ["true"], "meaning": "Cannot be used: aria-disabled=\"true\" and no href on a link (disabled on a button); muted, not-allowed, no hover" },
    {
      "id": "expanded", "attr": "open",
      "meaning": "Menu is open (details)"
    },
    {
      "id": "expanded", "attr": "aria-expanded",
      "values": [
        "true",
        "false"
      ],
      "meaning": "Set on the trigger by JS"
    }
  ],
  "aria": [
    { "selector": ".at-menu__item[aria-disabled=\"true\"]", "requires": ["role"], "forbids": ["href"], "message": "a disabled link has role=\"link\" (or its own role) and no href (state-debt §5)" },
    {
      "selector": ".at-menu__trigger",
      "requires": [
        "aria-haspopup"
      ],
      "message": "trigger needs aria-haspopup=menu"
    },
    {
      "selector": ".at-menu__content",
      "requires": [
        "role",
        "aria-label|aria-labelledby"
      ],
      "message": "menu needs role=menu and a name"
    },
    {
      "selector": ".at-menu__item",
      "requires": [
        "role"
      ],
      "message": "menu items need role=menuitem"
    }
  ],
  "behavior": "menu",
  "noJs": "<details>/<summary> opens and closes the menu; items are normal links and buttons.",
  "parents": [],
  "mistakes": [],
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
