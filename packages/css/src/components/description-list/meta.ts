import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "description-list",
  "group": "data",
  "title": {
    "vi": "Danh sách mô tả",
    "en": "Description list"
  },
  "summary": {
    "vi": "Cặp nhãn – giá trị, hai cột (một cột trên điện thoại).",
    "en": "Label–value pairs in two columns (one on phones)."
  },
  "use": {
    "vi": [
      "Thông tin chi tiết của một đối tượng"
    ],
    "en": [
      "Details of one item"
    ]
  },
  "avoid": {
    "vi": [
      "Danh sách nhiều đối tượng (dùng table)"
    ],
    "en": [
      "Many items (use table)"
    ]
  },
  "root": "at-dl",
  "refs": { "ant": "Descriptions", "carbon": "—" },
  "mantine": "core/table",
  "noJs": "Fully static.",
  "a11y": [
    "Use <dl>, <dt>, <dd>."
  ],
  "elements": [
    "row",
    "term",
    "detail"
  ],
  "modifiers": [],
  "requiredStates": ["empty", "skeleton", "error"],
  "states": [
    { "id": "empty", "attr": "at-empty", "meaning": "No data: at-empty in place of the whole at-dl" },
    { "id": "skeleton", "attr": "at-skeleton", "meaning": "Loading: aria-busy on at-dl; terms stay, at-skeleton in each detail" },
    { "id": "error", "attr": "at-alert", "meaning": "Load failed: a danger at-alert with a Retry button in at-alert__body, in place of the whole at-dl" }
  ],
  "aria": [],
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
