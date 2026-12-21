import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "status-dot",
  "group": "data",
  "title": {
    "vi": "Chấm trạng thái",
    "en": "Status dot"
  },
  "summary": {
    "vi": "Chấm 8px kèm chữ: cách mặc định để hiện trạng thái.",
    "en": "An 8px dot with text: the default way to show status."
  },
  "use": {
    "vi": [
      "Trạng thái trong bảng và danh sách"
    ],
    "en": [
      "Status in tables and lists"
    ]
  },
  "avoid": {
    "vi": [
      "Chỉ có chấm, không có chữ"
    ],
    "en": [
      "A dot without text"
    ]
  },
  "root": "at-status",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Chấm kèm chữ, cách hiện trạng thái mặc định trong bảng; gần Badge kiểu status của Ant, còn Badge của AdTRUE là pill.", "en": "A dot with text, the default way to show status in tables; close to Ant's status Badge, while the AdTRUE Badge is a pill." } },
  "noJs": "Fully static.",
  "a11y": [
    "The dot is aria-hidden; the text is the status."
  ],
  "modifiers": [
    "success",
    "warning",
    "danger",
    "info",
    "neutral"
  ],
  "elements": [
    "dot",
    "text"
  ],
  "aria": [
    {
      "selector": ".at-status__dot",
      "requires": [
        "aria-hidden"
      ],
      "message": "the dot is decorative; the text carries meaning"
    }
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
