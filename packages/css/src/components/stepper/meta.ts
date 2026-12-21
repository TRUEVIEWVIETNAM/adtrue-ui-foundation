import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "stepper",
  "group": "navigation",
  "title": {
    "vi": "Các bước",
    "en": "Stepper"
  },
  "summary": {
    "vi": "Các bước của một quy trình; ngang trên máy tính, dọc trên điện thoại.",
    "en": "Steps of a process; horizontal on desktop, vertical on phones."
  },
  "use": {
    "vi": [
      "Quy trình nhiều bước (tạo chiến dịch)"
    ],
    "en": [
      "Multi-step flows (create a campaign)"
    ]
  },
  "avoid": {
    "vi": [
      "Các phần ngang hàng (dùng tabs)"
    ],
    "en": [
      "Peer sections (use tabs)"
    ]
  },
  "root": "at-stepper",
  "refs": { "ant": "Steps", "carbon": "Progress indicator" },
  "mantine": "core/stepper",
  "noJs": "Fully static.",
  "a11y": [],
  "elements": [
    "step",
    "marker",
    "label"
  ],
  "stateExemptions": [{ "id": "disabled", "reason": {"vi": "Stepper chỉ hiển thị tiến độ; không có bước nào bấm được để khoá.", "en": "The stepper only shows progress; it has no clickable step to lock."} }],
  "states": [
    {
      "id": "custom", "attr": "data-state",
      "values": [
        "complete",
        "current",
        "upcoming"
      ],
      "meaning": "Step status"
    },
    {
      "id": "selected", "attr": "aria-current",
      "values": [
        "step"
      ],
      "meaning": "Current step"
    }
  ],
  "aria": [
    {
      "selector": ".at-stepper",
      "requires": [
        "aria-label|aria-labelledby"
      ],
      "message": "stepper needs a name"
    }
  ],
  "modifiers": [],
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
