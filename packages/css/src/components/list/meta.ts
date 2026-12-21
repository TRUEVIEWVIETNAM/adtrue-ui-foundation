import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "list",
  "group": "data",
  "title": {
    "vi": "Danh sách",
    "en": "List"
  },
  "summary": {
    "vi": "Danh sách dòng có tiêu đề, thông tin phụ và thao tác.",
    "en": "Rows with a title, meta and actions."
  },
  "use": {
    "vi": [
      "Danh sách ngắn không cần cột"
    ],
    "en": [
      "Short lists without columns"
    ]
  },
  "avoid": {
    "vi": [
      "Dữ liệu nhiều cột (dùng table)"
    ],
    "en": [
      "Multi-column data (use table)"
    ]
  },
  "root": "at-list",
  "refs": { "ant": "List", "carbon": ["Contained list", "List"] },
  "mantine": "core/list",
  "noJs": "Fully static.",
  "a11y": [
    "A contained list (Carbon contained list) is an at-list right inside an at-card--flush: the card header names it (aria-labelledby on the list) and holds its actions; with --at-list-max-height the list scrolls under a header that stays put."
  ],
  "elements": [
    "item",
    "body",
    "title",
    "meta",
    "actions",
    "link"
  ],
  "requiredStates": ["empty", "skeleton", "error"],
  "states": [
    { "id": "empty", "attr": "at-empty", "meaning": "No data: at-empty in place of the whole list (an empty list means nothing to screen readers)" },
    { "id": "skeleton", "attr": "at-skeleton", "meaning": "Loading: an at-skeleton-group (aria-busy) of text bars in place of the whole list (an empty list means nothing to screen readers)" },
    { "id": "error", "attr": "at-alert", "meaning": "Load failed: a danger at-alert with a Retry button in at-alert__body, in place of the whole list (an empty list means nothing to screen readers)" },
    {
      "id": "selected", "attr": "aria-selected",
      "values": [
        "true"
      ],
      "meaning": "Selected row in an interactive list"
    }
  ],
  "aria": [
    {
      "selector": ".at-list[role='listbox'] .at-list__item",
      "requires": [
        "role",
        "aria-selected"
      ],
      "message": "listbox items need role=option and aria-selected"
    }
  ],
  "modifiers": [],
  "parents": [],
  "mistakes": [
    {
      "bad": "at-list__link (or a product class) wrapping the whole row",
      "good": "<a class=\"at-list__body\" href> as the row body, at-list__actions beside it",
      "why": "at-list__link is a small colored text link for actions; a linked body keeps the text color, highlights the whole row on hover and draws the focus ring on the row."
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
      "id": "linked",
      "title": {
        "vi": "Dòng là liên kết",
        "en": "Linked rows"
      },
      "file": "linked.html"
    },
    {
      "id": "contained",
      "title": {
        "vi": "Trong thẻ có header (contained list)",
        "en": "In a card with a header (contained list)"
      },
      "file": "contained.html"
    }
  ]
});
