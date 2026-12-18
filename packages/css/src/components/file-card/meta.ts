import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "file-card",
  "group": "agent",
  "title": {
    "vi": "File do trợ lý tạo",
    "en": "File card"
  },
  "summary": {
    "vi": "File trợ lý tạo ra cho người dùng (báo cáo Excel, CSV, PDF): tên, định dạng, cỡ, nút tải.",
    "en": "A file the assistant produced (Excel report, CSV, PDF): name, format, size, download button."
  },
  "use": {
    "vi": [
      "Báo cáo, bản xuất dữ liệu trợ lý vừa tạo"
    ],
    "en": [
      "Reports and data exports the assistant just made"
    ]
  },
  "avoid": {
    "vi": [
      "File người dùng đính kèm (dùng attachment)"
    ],
    "en": [
      "Files the user attached (use attachment)"
    ]
  },
  "root": "at-file-card",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "File trợ lý AI tạo ra hoặc nhận được, hiện trong tin nhắn.", "en": "A file the AI assistant made or received, shown in a message." } },
  "elements": [
    "icon",
    "text",
    "name",
    "meta",
    "action"
  ],
  "noJs": "Static; the download is a plain link.",
  "a11y": [
    "The download link is described by the file name (aria-describedby), so \"Tải về\" is not ambiguous.",
    "Compact action (at-icon-btn, for a chat answer): the link has no visible text, so it needs aria-label (\"Tải về\") as well as aria-describedby."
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
