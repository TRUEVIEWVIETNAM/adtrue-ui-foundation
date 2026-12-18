import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "button",
  "title": {
    "vi": "Nút",
    "en": "Button"
  },
  "summary": {
    "vi": "Nút bấm theo hai trục: biến thể (default, filled, light, outline, subtle) × màu; năm cỡ xs–xl (28–52px).",
    "en": "Buttons with two axes: variant (default, filled, light, outline, subtle) × color; five sizes xs–xl (28–52px)."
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
  "refs": { "ant": "Button", "carbon": "Button" },
  "mantine": "core/button",
  "group": "action",
  "noJs": "Fully static (native control).",
  "a11y": [
    "Use <button type=\"button\"> for actions and <a class=\"at-btn\"> only for navigation.",
    "Only one primary button per view.",
    "Busy buttons keep their label and set aria-busy=\"true\"."
  ],
  "modifiers": [
    "filled",
    "light",
    "outline",
    "subtle",
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "gray",
    "xs",
    "sm",
    "lg",
    "xl",
    "block"
  ],
  "elements": [
    "icon",
    "label"
  ],
  "states": [
    {
      "id": "disabled", "attr": "disabled",
      "meaning": "Not available"
    },
    {
      "id": "loading", "attr": "aria-busy",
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
      "good": "<button class=\"at-btn at-btn--filled\" type=\"button\">Lưu</button>",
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
