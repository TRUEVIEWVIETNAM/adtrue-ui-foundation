import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "theme-icon",
  "title": {
    "vi": "Icon nền màu",
    "en": "Theme icon"
  },
  "summary": {
    "vi": "Icon trong ô vuông tô màu, đánh dấu loại nội dung.",
    "en": "An icon in a tinted square marking a kind of content."
  },
  "use": {
    "vi": [
      "Đầu thẻ thống kê, đầu thông báo, danh sách tính năng"
    ],
    "en": [
      "Stat cards, notifications, feature lists"
    ]
  },
  "avoid": {
    "vi": [
      "Nút bấm có icon (dùng icon button)"
    ],
    "en": [
      "Clickable icons (use icon button)"
    ]
  },
  "root": "at-theme-icon",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Icon trong ô màu cho thẻ số liệu và danh sách; Ant và Carbon không có component riêng.", "en": "An icon in a tinted square for stat cards and lists; Ant and Carbon have no component for it." } },
  "mantine": "core/theme-icon",
  "group": "data",
  "noJs": "Fully static.",
  "a11y": [
    "Decorative: aria-hidden=\"true\"; the text next to it carries the meaning."
  ],
  "elements": [],
  "aria": [],
  "modifiers": [
    "light",
    "outline",
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "gray",
    "sm",
    "lg",
    "round"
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
