import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "tooltip",
  "group": "overlay",
  "title": {
    "vi": "Chú thích nổi",
    "en": "Tooltip"
  },
  "summary": {
    "vi": "Chú thích ngắn hiện khi hover hoặc focus; chạy bằng CSS, JS thêm độ trễ và phím Esc.",
    "en": "A short hint on hover or focus; CSS-only, JS adds delay and Esc."
  },
  "use": {
    "vi": [
      "Giải thích nút icon"
    ],
    "en": [
      "Explain an icon button"
    ]
  },
  "avoid": {
    "vi": [
      "Thông tin cần thiết để làm việc (đặt thẳng trong trang)"
    ],
    "en": [
      "Information needed to complete a task (put it in the page)"
    ]
  },
  "root": "at-tooltip",
  "refs": { "ant": "Tooltip", "carbon": "Tooltip" },
  "mantine": "core/tooltip",
  "a11y": [
    "The trigger references the tooltip with aria-describedby."
  ],
  "elements": [
    "content"
  ],
  "aria": [
    {
      "selector": ".at-tooltip__content",
      "requires": [
        "role",
        "id"
      ],
      "message": "tooltip needs role=tooltip and an id referenced by aria-describedby"
    }
  ],
  "behavior": "tooltip",
  "noJs": "Shows on :hover and :focus-within with CSS.",
  "modifiers": [],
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
