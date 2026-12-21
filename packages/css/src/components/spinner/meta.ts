import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "spinner",
  "group": "feedback",
  "title": {
    "vi": "Vòng chờ",
    "en": "Spinner"
  },
  "summary": {
    "vi": "Vòng xoay khi đang tải; nhấp nháy chậm khi người dùng giảm chuyển động.",
    "en": "A rotating ring while loading; slow fade under reduced motion."
  },
  "use": {
    "vi": [
      "Chờ ngắn không biết bao lâu"
    ],
    "en": [
      "Short waits of unknown length"
    ]
  },
  "avoid": {
    "vi": [
      "Tải cả trang (dùng skeleton)"
    ],
    "en": [
      "Whole-page loading (use skeleton)"
    ]
  },
  "root": "at-spinner",
  "refs": { "ant": "Spin", "carbon": "Loading" },
  "mantine": "core/loader",
  "noJs": "Fully static.",
  "a11y": [],
  "modifiers": [
    "sm",
    "lg"
  ],
  "aria": [
    {
      "selector": ".at-spinner:not([aria-hidden=\"true\"])",
      "requires": [
        "role"
      ],
      "message": "spinner needs role=status and hidden text"
    }
  ],
  "elements": [],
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
