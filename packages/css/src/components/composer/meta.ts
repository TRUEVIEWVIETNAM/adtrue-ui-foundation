import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "composer",
  "group": "agent",
  "title": {
    "vi": "Ô soạn tin",
    "en": "Composer"
  },
  "summary": {
    "vi": "Ô soạn câu hỏi cho trợ lý: tự giãn, Enter gửi, Shift+Enter xuống dòng, nút Dừng khi trợ lý đang trả lời, menu lệnh \"/\", file đính kèm.",
    "en": "Where the user writes to the assistant: auto-growing, Enter sends, Shift+Enter adds a line, Stop while the assistant answers, \"/\" command menu, attachments."
  },
  "use": {
    "vi": [
      "Ô nhập ở cuối khung chat với trợ lý"
    ],
    "en": [
      "The input at the bottom of an assistant chat"
    ]
  },
  "avoid": {
    "vi": [
      "Ô nhập nhiều dòng trong form (dùng textarea)"
    ],
    "en": [
      "Multi-line fields in forms (use textarea)"
    ]
  },
  "root": "at-composer",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Ô nhập của trợ lý AI, có đính kèm và gợi ý @; Ant và Carbon không có.", "en": "The AI assistant's input with attachments and @ suggestions; Ant and Carbon have none." } },
  "elements": [
    "input",
    "bar",
    "attach",
    "hint",
    "send",
    "stop",
    "listbox",
    "option"
  ],
  "states": [
    {
      "id": "custom", "attr": "data-state",
      "values": [
        "running"
      ],
      "meaning": "The assistant is answering: Send is replaced by Stop and Enter does not send"
    }
  ],
  "behavior": "composer",
  "noJs": "A plain form: the textarea posts with the Send button; Stop and the command menu need JavaScript. With JavaScript the same native post still happens unless an at:submit listener calls preventDefault() (then the box is cleared).",
  "a11y": [
    "The textarea has a (visually hidden) label and is described by the key hint.",
    "Enter never sends while an IME is composing (Vietnamese Telex, Japanese).",
    "The command menu is a listbox: arrows move, Enter picks, Esc closes."
  ],
  "aria": [
    {
      "selector": ".at-composer__attach",
      "requires": [
        "aria-label"
      ],
      "message": "Icon-only attach button needs a name."
    }
  ],
  "mistakes": [
    {
      "bad": "Sending on keydown Enter without checking isComposing",
      "good": "Use the composer behavior (it ignores Enter during IME composition)",
      "why": "Vietnamese and Japanese input methods use Enter to confirm a word."
    },
    {
      "bad": "Handling at:submit (fetch, append the message) without calling event.preventDefault()",
      "good": "Call event.preventDefault() in the at:submit listener; React Composer onSubmit does it for you",
      "why": "An uncancelled at:submit means nobody handled the text: the form also posts natively and the box keeps the text."
    },
    {
      "bad": "An attach button without a handler",
      "good": "Render .at-composer__attach only when it opens a file picker (React: pass onAttach)",
      "why": "A button that does nothing is a dead control for keyboard and screen reader users."
    }
  ],
  "modifiers": [],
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
