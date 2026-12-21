import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "conversation-list",
  "group": "agent",
  "title": {
    "vi": "Danh sách hội thoại",
    "en": "Conversation list"
  },
  "summary": {
    "vi": "Lịch sử hội thoại với trợ lý: tiêu đề, thời gian, hội thoại đang mở, nút xoá.",
    "en": "Past assistant conversations: title, time, the open one, delete button."
  },
  "use": {
    "vi": [
      "Cột lịch sử trong trang trợ lý",
      "Menu lịch sử trong panel trợ lý"
    ],
    "en": [
      "The history column of the assistant page",
      "The history menu of the assistant panel"
    ]
  },
  "avoid": {
    "vi": [
      "Danh sách dữ liệu nghiệp vụ (dùng list hoặc table)"
    ],
    "en": [
      "Business data lists (use list or table)"
    ]
  },
  "root": "at-conversations",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Danh sách các cuộc trò chuyện với trợ lý AI.", "en": "The list of chats with the AI assistant." } },
  "elements": [
    "list",
    "item",
    "link",
    "title",
    "time",
    "delete"
  ],
  "states": [
    {
      "id": "selected", "attr": "aria-current",
      "values": [
        "page"
      ],
      "meaning": "The conversation that is open"
    }
  ],
  "noJs": "Fully static: links open conversations; delete posts through the app.",
  "a11y": [
    "It is a nav landmark with an aria-label.",
    "Long titles are cut with an ellipsis; the full title stays in the delete button's label."
  ],
  "aria": [
    {
      "selector": ".at-conversations",
      "requires": [
        "aria-label"
      ],
      "message": "Name the navigation (\"Lịch sử hội thoại\")."
    },
    {
      "selector": ".at-conversations__delete",
      "requires": [
        "aria-label"
      ],
      "message": "The delete button must name the conversation."
    }
  ],
  "modifiers": [],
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
