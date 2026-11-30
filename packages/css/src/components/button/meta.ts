import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "button",
  "title": {
    "vi": "Nút",
    "en": "Button"
  },
  "summary": {
    "vi": "Nút bấm với các biến thể primary, secondary, ghost, danger và ba cỡ.",
    "en": "Buttons in primary, secondary, ghost and danger variants, three sizes."
  },
  "use": {
    "vi": [
      "Thực hiện một hành động"
    ],
    "en": [
      "Trigger an action"
    ]
  },
  "avoid": {
    "vi": [
      "Điều hướng sang trang khác (dùng link)"
    ],
    "en": [
      "Navigating to another page (use a link)"
    ]
  },
  "root": "at-btn",
  "group": "action",
  "noJs": "Fully static (native control).",
  "a11y": [
    "Use <button type=\"button\"> for actions and <a class=\"at-btn\"> only for navigation.",
    "Only one primary button per view.",
    "Busy buttons keep their label and set aria-busy=\"true\"."
  ],
  "modifiers": [
    "primary",
    "secondary",
    "ghost",
    "danger",
    "sm",
    "lg",
    "block"
  ],
  "elements": [
    "icon",
    "label"
  ],
  "states": [
    {
      "attr": "disabled",
      "meaning": "Not available"
    },
    {
      "attr": "aria-busy",
      "values": [
        "true"
      ],
      "meaning": "Working; clicks are ignored and a spinner shows"
    }
  ],
  "aria": [
    {
      "selector": ".at-btn[aria-busy='true']",
      "requires": [
        "aria-live|aria-label|aria-describedby"
      ],
      "message": "a busy button should announce its state"
    }
  ],
  "mistakes": [
    {
      "bad": "<button class=\"at-btn\" style=\"background:#6b3ff2\">Lưu</button>",
      "good": "<button class=\"at-btn at-btn--primary\" type=\"button\">Lưu</button>",
      "why": "Variants come from modifiers and tokens."
    }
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
    }
  ]
});
