import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "command-palette",
  "group": "navigation",
  "title": {
    "vi": "Tìm nhanh",
    "en": "Command palette"
  },
  "summary": {
    "vi": "Hộp tìm nhanh trang và thao tác, mở bằng Ctrl/⌘+K. Cần JS; không có JS thì nút là link sang trang tìm kiếm.",
    "en": "Quick search for pages and actions, Ctrl/⌘+K. Needs JS; without it the trigger links to the search page."
  },
  "use": {
    "vi": [
      "Người dùng thường xuyên cần nhảy nhanh"
    ],
    "en": [
      "Power users jumping around"
    ]
  },
  "avoid": {
    "vi": [
      "Tìm kiếm trong một danh sách (dùng search)"
    ],
    "en": [
      "Searching within one list (use search)"
    ]
  },
  "root": "at-command",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Ô tìm nhanh mọi màn và lệnh (⌘K); Ant và Carbon không có.", "en": "Quick search for every screen and command (⌘K); Ant and Carbon have none." } },
  "mantine": "x/spotlight",
  "noJs": "The trigger is a link to the search page; the palette (data-at-js-only) is never shown.",
  "a11y": [
    "Arrow keys move aria-activedescendant; Enter opens; Esc closes and returns focus."
  ],
  "freeElements": ["trigger", "kbd"],
  "elements": [
    "trigger",
    "kbd",
    "search",
    "input",
    "list",
    "group",
    "option",
    "empty"
  ],
  "aria": [
    {
      "selector": ".at-command__input",
      "requires": [
        "role",
        "aria-controls",
        "aria-label|aria-labelledby"
      ],
      "message": "palette input needs role=combobox, aria-controls and a name"
    },
    {
      "selector": ".at-command__list",
      "requires": [
        "role"
      ],
      "message": "results need role=listbox"
    }
  ],
  "behavior": "command",
  "modifiers": [],
  "states": [
    { "id": "disabled", "attr": "aria-disabled", "values": ["true"], "meaning": "An option shown but not choosable: \"disabled\": true in the items JSON; the arrow keys skip it" },
    { "id": "selected", "attr": "aria-selected", "values": ["true"], "meaning": "The active option, set by the behavior while moving with the arrow keys" }
  ],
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
