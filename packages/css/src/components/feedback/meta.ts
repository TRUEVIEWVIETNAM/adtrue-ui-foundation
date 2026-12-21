import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "feedback",
  "group": "agent",
  "title": {
    "vi": "Đánh giá câu trả lời",
    "en": "Feedback"
  },
  "summary": {
    "vi": "Thích / không thích một câu trả lời của trợ lý; bấm lại để bỏ chọn.",
    "en": "Thumbs up / down on an assistant answer; press again to clear."
  },
  "use": {
    "vi": [
      "Dưới mỗi câu trả lời của trợ lý"
    ],
    "en": [
      "Under each assistant answer"
    ]
  },
  "avoid": {
    "vi": [
      "Đánh giá sản phẩm nhiều mức (dùng radio)"
    ],
    "en": [
      "Multi-level ratings (use radio)"
    ]
  },
  "root": "at-feedback",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Nút thích / không thích và góp ý cho câu trả lời của trợ lý AI.", "en": "Thumbs up / down and comments on an AI assistant answer." } },
  "elements": [
    "up",
    "down"
  ],
  "states": [
    {
      "id": "selected", "attr": "aria-pressed",
      "values": [
        "true",
        "false"
      ],
      "meaning": "The current vote (at most one pressed)"
    }
  ],
  "behavior": "feedback",
  "noJs": "The buttons render but do nothing; send votes through the app's own form if JS is off.",
  "a11y": [
    "The pair is a labelled group; each button is a toggle with aria-pressed and an aria-label."
  ],
  "aria": [
    {
      "selector": ".at-feedback",
      "requires": [
        "aria-label"
      ],
      "message": "Name the group (\"Đánh giá câu trả lời\")."
    },
    {
      "selector": ".at-feedback__up",
      "requires": [
        "aria-pressed",
        "aria-label"
      ],
      "message": "Toggle buttons need aria-pressed and a name."
    },
    {
      "selector": ".at-feedback__down",
      "requires": [
        "aria-pressed",
        "aria-label"
      ],
      "message": "Toggle buttons need aria-pressed and a name."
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
