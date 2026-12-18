import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "attachment",
  "group": "agent",
  "title": {
    "vi": "File đính kèm",
    "en": "Attachment"
  },
  "summary": {
    "vi": "File người dùng gửi kèm câu hỏi (trong ô soạn hoặc trong tin nhắn): icon hoặc ảnh nhỏ, tên, cỡ, tiến độ tải, nút bỏ.",
    "en": "A file attached to a question (in the composer or in a message): icon or thumbnail, name, size, upload progress, remove button."
  },
  "use": {
    "vi": [
      "File, ảnh chụp màn hình người dùng đính kèm khi hỏi trợ lý"
    ],
    "en": [
      "Files and screenshots a user attaches when asking the assistant"
    ]
  },
  "avoid": {
    "vi": [
      "File do trợ lý tạo ra (dùng file-card)",
      "Khu vực kéo thả tải lên (dùng file-upload)"
    ],
    "en": [
      "Files the assistant produced (use file-card)",
      "A drop zone (use file-upload)"
    ]
  },
  "root": "at-attachment",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "File đính kèm trong ô nhập của trợ lý AI trước khi gửi.", "en": "A file attached in the AI assistant's composer before sending." } },
  "modifiers": [
    "image"
  ],
  "elements": [
    "list",
    "icon",
    "thumb",
    "name",
    "size",
    "progress",
    "remove"
  ],
  "freeElements": [
    "list"
  ],
  "noJs": "Static; removing a file is the app's job (a form button works without JS).",
  "a11y": [
    "Attachments sit in a list (.at-attachment__list) with an aria-label.",
    "The remove button names the file: \"Bỏ <tên file>\"."
  ],
  "aria": [
    {
      "selector": ".at-attachment__remove",
      "requires": [
        "aria-label"
      ],
      "message": "The remove button must name the file."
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
