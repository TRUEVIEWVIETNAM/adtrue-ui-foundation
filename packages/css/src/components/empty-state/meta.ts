import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "empty-state",
  "group": "feedback",
  "title": {
    "vi": "Trạng thái trống",
    "en": "Empty state"
  },
  "summary": {
    "vi": "Thông báo khi chưa có dữ liệu, kèm hành động tiếp theo.",
    "en": "Shown when there is no data yet, with the next action."
  },
  "use": {
    "vi": [
      "Danh sách, bảng, kết quả tìm kiếm rỗng"
    ],
    "en": [
      "Empty lists, tables, search results"
    ]
  },
  "avoid": {
    "vi": [
      "Lỗi tải dữ liệu (dùng alert)"
    ],
    "en": [
      "Load errors (use alert)"
    ]
  },
  "root": "at-empty",
  "refs": { "ant": "Empty", "carbon": "—" },
  "mantine": "core/paper",
  "noJs": "Fully static.",
  "a11y": [],
  "elements": [
    "title",
    "text",
    "actions"
  ],
  "modifiers": [],
  "states": [],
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
