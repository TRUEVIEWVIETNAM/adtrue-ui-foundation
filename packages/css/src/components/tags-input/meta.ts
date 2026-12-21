import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "tags-input",
  "title": {
    "vi": "Ô nhập thẻ",
    "en": "Tags input"
  },
  "summary": {
    "vi": "Gõ rồi Enter hoặc dấu phẩy để thêm thẻ; giá trị gửi đi là chuỗi phân tách bằng dấu phẩy.",
    "en": "Type and press Enter or comma to add a tag; submits a comma-separated string."
  },
  "use": {
    "vi": [
      "Từ khoá, khu vực, nhãn tự do"
    ],
    "en": [
      "Keywords, regions, free-form labels"
    ]
  },
  "avoid": {
    "vi": [
      "Chọn từ danh sách cố định (dùng multi-select)"
    ],
    "en": [
      "Picking from a fixed list (use multi-select)"
    ]
  },
  "root": "at-tags-input",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Ô nhập nhiều từ khoá tự do thành thẻ; gần Select mode tags của Ant nhưng không cần danh sách gợi ý.", "en": "Free keywords typed into tags; close to Ant's Select in tags mode but without a list of options." } },
  "mantine": "core/tags-input",
  "group": "input",
  "noJs": "A text input with the comma-separated value; with JS it is hidden and kept in sync.",
  "a11y": [
    "Each tag has a remove button named \"Bỏ <tag>\".",
    "Backspace in an empty entry removes the last tag."
  ],
  "elements": [
    "source",
    "control",
    "entry"
  ],
  "behavior": "tags-input",
  "aria": [
    {
      "selector": ".at-tags-input__source",
      "requires": [
        "id|aria-label|aria-labelledby"
      ],
      "message": "tags input needs a label"
    }
  ],
  "modifiers": ["xs", "sm", "lg", "xl"],
  "requiredStates": ["loading"],
  "states": [
    { "id": "loading", "attr": "aria-busy", "values": ["true"], "meaning": "Checking tags: aria-busy on at-tags-input; a spinner shows at the end of the box" },
    { "id": "disabled", "attr": "disabled", "meaning": "Cannot be used; the field looks like a disabled at-input" },
    { "id": "readonly", "attr": "readonly", "meaning": "Read-only: readable and copyable, still submitted; interactive parts hidden" },
    { "id": "invalid", "attr": "aria-invalid", "values": ["true"], "meaning": "Wrong value: put aria-invalid and aria-describedby on the source input; the behavior mirrors them" }
  ],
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
