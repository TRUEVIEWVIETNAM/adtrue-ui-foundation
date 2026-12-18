import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "drag-handle",
  "title": {
    "vi": "Tay nắm kéo",
    "en": "Drag handle"
  },
  "summary": {
    "vi": "Nút có icon grip để kéo đổi thứ tự dòng trong bảng, danh sách hoặc cây.",
    "en": "A grip button to reorder rows of a table, list or tree."
  },
  "use": {
    "vi": [
      "Đổi thứ tự playlist, menu, trọng số (Drupal tabledrag)",
      "Chuyển một mục vào nhóm khác trong cây"
    ],
    "en": [
      "Reordering playlists, menus, weights (Drupal tabledrag)",
      "Moving an item into another group of a tree"
    ]
  },
  "avoid": {
    "vi": [
      "Kéo thả là cách duy nhất để đổi thứ tự (luôn có cách bằng bàn phím hoặc nút Lên / Xuống)"
    ],
    "en": [
      "Drag and drop as the only way to reorder (always offer the keyboard or Up / Down buttons)"
    ]
  },
  "root": "at-drag-handle",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Nút kéo đổi thứ tự dòng, dùng được bằng bàn phím; Ant và Carbon để việc này cho thư viện kéo thả.", "en": "A handle to reorder rows that also works from the keyboard; Ant and Carbon leave it to drag-and-drop libraries." } },
  "group": "data",
  "noJs": "A styled button; the drag itself comes from the page's script (Drupal tabledrag, SortableJS…). AdTRUE only styles the states.",
  "a11y": [
    "The handle is a <button> with an aria-label that names the row (\"Kéo để đổi thứ tự: Khuyến mãi Tết\").",
    "Drag and drop cannot be the only way: keep weight fields, Up / Down buttons or keyboard moves (Drupal's \"Show row weights\").",
    "Your script sets the states: data-dragging on the row being moved, data-drop-target with data-drop=\"before|after|inside\" on the row under the pointer (at-table rows, at-list__item, at-tree__item)."
  ],
  "elements": [],
  "aria": [
    {
      "selector": ".at-drag-handle",
      "requires": [
        "aria-label|aria-labelledby"
      ],
      "message": "drag handle needs an aria-label that names the row"
    }
  ],
  "modifiers": [],
  "states": [
    {
      "id": "custom", "attr": "data-dragging",
      "values": [
        ""
      ],
      "meaning": "On the row being dragged (table tr, at-list__item, at-tree__item): lifted with --at-shadow-md"
    },
    {
      "id": "custom", "attr": "data-drop",
      "values": [
        "before",
        "after",
        "inside"
      ],
      "meaning": "With data-drop-target on the row under the pointer: a 2px primary line above or below, or a tinted row for inside"
    }
  ],
  "parents": [],
  "mistakes": [
    {
      "bad": "<span class=\"at-drag-handle\">⋮⋮</span>",
      "good": "<button class=\"at-drag-handle\" type=\"button\" aria-label=\"Kéo để đổi thứ tự: Khuyến mãi Tết\"><svg class=\"at-icon\">…grip-vertical…</svg></button>",
      "why": "A span cannot take focus and has no name; the Tabler grip icon keeps the look consistent."
    }
  ],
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
        "vi": "Trạng thái kéo thả",
        "en": "Drag states"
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
