import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "popover",
  "group": "overlay",
  "title": {
    "vi": "Hộp nổi",
    "en": "Popover"
  },
  "summary": {
    "vi": "Hộp nổi chứa nội dung tự do (bộ lọc, chi tiết nhanh).",
    "en": "A floating box with free content (filters, quick details)."
  },
  "use": {
    "vi": [
      "Bộ lọc nhỏ, xem nhanh chi tiết"
    ],
    "en": [
      "Small filters, quick details"
    ]
  },
  "avoid": {
    "vi": [
      "Nội dung dài hoặc form chính (dùng dialog / drawer)"
    ],
    "en": [
      "Long content or main forms (use dialog / drawer)"
    ]
  },
  "root": "at-popover",
  "refs": { "ant": "Popover", "carbon": "Popover" },
  "mantine": "core/popover",
  "a11y": [
    "Esc closes and returns focus to the trigger."
  ],
  "modifiers": [
    "end"
  ],
  "elements": [
    "trigger",
    "content",
    "title"
  ],
  "aria": [
    {
      "selector": ".at-popover__content",
      "requires": [
        "role",
        "aria-label|aria-labelledby"
      ],
      "message": "popover content needs role=dialog and a name"
    }
  ],
  "behavior": "popover",
  "noJs": "<details>/<summary> opens and closes it.",
  "states": [],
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
