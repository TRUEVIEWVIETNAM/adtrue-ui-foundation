import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "code-block",
  "group": "agent",
  "title": {
    "vi": "Khối code",
    "en": "Code block"
  },
  "summary": {
    "vi": "Khối code trong câu trả lời: nhãn ngôn ngữ, nút chép, cuộn ngang khi dòng dài.",
    "en": "Code in an answer: language label, copy button, horizontal scrolling for long lines."
  },
  "use": {
    "vi": [
      "Code, SQL, lệnh hoặc JSON trong câu trả lời của trợ lý"
    ],
    "en": [
      "Code, SQL, commands or JSON in an assistant answer"
    ]
  },
  "avoid": {
    "vi": [
      "Một từ khoá trong câu (dùng <code> trong at-prose)"
    ],
    "en": [
      "A keyword inside a sentence (use <code> in at-prose)"
    ]
  },
  "root": "at-code",
  "refs": { "ant": "—", "carbon": "Code snippet" },
  "mantine": "x/code-highlight",
  "behavior": "copy",
  "elements": [
    "head",
    "lang",
    "copy",
    "body"
  ],
  "noJs": "The code is readable and selectable; the copy button (data-at-js-only) stays hidden.",
  "a11y": [
    "The <pre> is focusable (tabindex=\"0\") and labelled, so keyboard users can scroll it.",
    "The copy button has an aria-label; after copying it announces \"Đã chép\"."
  ],
  "aria": [
    {
      "selector": ".at-code__copy",
      "requires": [
        "aria-label"
      ],
      "message": "Icon-only copy button needs a name."
    }
  ],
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
