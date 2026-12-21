import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "proposal",
  "group": "agent",
  "title": {
    "vi": "Đề xuất hành động",
    "en": "Action proposal"
  },
  "summary": {
    "vi": "Trợ lý đề xuất một thay đổi cần người duyệt (tạo lịch phát, gửi lệnh tới màn hình): lý do, phạm vi, nút Duyệt / Bỏ qua, kết quả.",
    "en": "The assistant proposes a change that needs human approval (create a schedule, send a command to screens): reason, scope, Approve / Skip, outcome."
  },
  "use": {
    "vi": [
      "Mọi hành động có ghi hoặc gửi lệnh do trợ lý khởi xướng"
    ],
    "en": [
      "Any write or command the assistant initiates"
    ]
  },
  "avoid": {
    "vi": [
      "Câu hỏi xác nhận không do trợ lý đề xuất (dùng confirm)"
    ],
    "en": [
      "Confirmations not proposed by the assistant (use confirm)"
    ]
  },
  "root": "at-proposal",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Đề xuất thay đổi của trợ lý AI để người dùng duyệt hoặc bỏ.", "en": "A change the AI assistant proposes for the user to approve or discard." } },
  "elements": [
    "title",
    "reason",
    "scope",
    "actions",
    "result"
  ],
  "states": [
    {
      "id": "custom", "attr": "data-state",
      "values": [
        "approved",
        "rejected"
      ],
      "meaning": "Decided: buttons are disabled and .at-proposal__result says what happened"
    }
  ],
  "noJs": "Static; the buttons post to the app (wrap them in a form for no-JS).",
  "a11y": [
    "The proposal is a section labelled by its title.",
    "The result is a status message (role=\"status\") so the decision is announced."
  ],
  "mistakes": [
    {
      "bad": "Running the action as soon as the assistant decides",
      "good": "Show an at-proposal and act only after Duyệt",
      "why": "Writes and commands proposed by AI always need a human approval step."
    }
  ],
  "modifiers": [],
  "aria": [],
  "parents": [],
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
