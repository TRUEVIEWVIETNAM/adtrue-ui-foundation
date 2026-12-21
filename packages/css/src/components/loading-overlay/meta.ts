import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "loading-overlay",
  "title": {
    "vi": "Lớp phủ đang tải",
    "en": "Loading overlay"
  },
  "summary": {
    "vi": "Phủ mờ một vùng và hiện spinner khi aria-busy=\"true\".",
    "en": "Dims an area and shows a spinner while aria-busy=\"true\"."
  },
  "use": {
    "vi": [
      "Bảng, thẻ đang tải lại dữ liệu"
    ],
    "en": [
      "Tables or cards reloading data"
    ]
  },
  "avoid": {
    "vi": [
      "Tải trang lần đầu (dùng skeleton)"
    ],
    "en": [
      "First page load (use skeleton)"
    ]
  },
  "root": "at-loading-overlay",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Lớp phủ đang tải trên một khối đã có nội dung; gần Spin bọc nội dung của Ant.", "en": "A loading layer over a block that already has content; close to Ant's Spin wrapping content." } },
  "mantine": "core/loading-overlay",
  "group": "feedback",
  "noJs": "Fully static: remove aria-busy to hide the layer.",
  "a11y": [
    "aria-busy=\"true\" on the region; the spinner inside has role=\"status\"."
  ],
  "elements": [
    "layer"
  ],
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
