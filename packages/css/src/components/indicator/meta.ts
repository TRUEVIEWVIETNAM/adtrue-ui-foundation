import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "indicator",
  "title": {
    "vi": "Chấm báo",
    "en": "Indicator"
  },
  "summary": {
    "vi": "Chấm hoặc số đếm ở góc một phần tử (avatar, icon).",
    "en": "A dot or count on the corner of an element (avatar, icon)."
  },
  "use": {
    "vi": [
      "Số thông báo mới, trạng thái trực tuyến"
    ],
    "en": [
      "Unread counts, online status"
    ]
  },
  "avoid": {
    "vi": [
      "Trạng thái chính của bản ghi (dùng badge)"
    ],
    "en": [
      "A record's main status (use badge)"
    ]
  },
  "root": "at-indicator",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Chấm hoặc số nhỏ gắn lên góc một phần tử; gần Badge dạng count của Ant.", "en": "A dot or small count on the corner of an element; close to Ant's count Badge." } },
  "mantine": "core/indicator",
  "group": "data",
  "noJs": "Fully static.",
  "a11y": [
    "The dot is aria-hidden; say the same thing in an .at-sr-only text or the child's aria-label."
  ],
  "elements": [
    "dot"
  ],
  "aria": [],
  "modifiers": [
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "gray",
    "top-start",
    "bottom-end",
    "bottom-start",
    "processing"
  ],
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
