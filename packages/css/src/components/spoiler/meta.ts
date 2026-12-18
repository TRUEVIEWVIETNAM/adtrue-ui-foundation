import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "spoiler",
  "title": {
    "vi": "Thu gọn nội dung",
    "en": "Spoiler"
  },
  "summary": {
    "vi": "Hiện phần đầu nội dung dài, nút Xem thêm / Thu gọn.",
    "en": "Shows the start of long content with Show more / Hide."
  },
  "use": {
    "vi": [
      "Mô tả dài, ghi chú, nhật ký"
    ],
    "en": [
      "Long descriptions, notes, logs"
    ]
  },
  "avoid": {
    "vi": [
      "Nội dung quan trọng phải đọc"
    ],
    "en": [
      "Content people must read"
    ]
  },
  "root": "at-spoiler",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Thu gọn đoạn nội dung dài kèm nút Xem thêm; gần Typography ellipsis expandable của Ant.", "en": "Collapses long content behind a Show more button; close to Ant's Typography ellipsis expandable." } },
  "mantine": "core/spoiler",
  "group": "data",
  "noJs": "<details>: the content hides behind the summary (\"Xem thêm\").",
  "a11y": [
    "With JS: a button with aria-expanded and aria-controls; short content shows no button."
  ],
  "elements": [
    "control",
    "content",
    "toggle"
  ],
  "behavior": "spoiler",
  "aria": [],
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
