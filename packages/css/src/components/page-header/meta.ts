import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "page-header",
  "group": "layout",
  "title": {
    "vi": "Tiêu đề trang",
    "en": "Page header"
  },
  "summary": {
    "vi": "Tiêu đề h1, mô tả ngắn và các nút chính của trang.",
    "en": "The h1 title, a short description and the page's main actions."
  },
  "use": {
    "vi": [
      "Đầu mỗi trang"
    ],
    "en": [
      "Top of every page"
    ]
  },
  "avoid": {
    "vi": [
      "Tiêu đề khối bên trong trang (dùng card header)"
    ],
    "en": [
      "Block titles inside a page (use the card header)"
    ]
  },
  "root": "at-page-header",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Tiêu đề trang kèm mô tả và nút chính, dùng chung mọi màn; PageHeader cũ của Ant đã chuyển sang Pro components.", "en": "Page title with description and main actions on every screen; Ant's old PageHeader moved to Pro components." } },
  "elements": [
    "main",
    "title",
    "description",
    "actions",
    "link"
  ],
  "aria": [],
  "noJs": "Fully static.",
  "a11y": [
    "The title is the page's only h1."
  ],
  "modifiers": [],
  "states": [],
  "parents": [],
  "mistakes": [
    {
      "bad": "Every page action as at-page-header__link, or several filled buttons",
      "good": "One primary action (\"Thêm màn hình\") as at-btn at-btn--filled; secondary actions (\"Xuất báo cáo\") as at-page-header__link",
      "why": "The page's main task must stand out; text links keep the rest quiet."
    }
  ],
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
