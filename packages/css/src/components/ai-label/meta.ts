import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "ai-label",
  "group": "feedback",
  "title": { "vi": "AI label", "en": "AI label" },
  "summary": { "vi": "Viên \"AI\" nhỏ cạnh nội dung do AI tạo hoặc gợi ý; bấm vào để biết AI đã làm gì.", "en": "A small \"AI\" pill next to AI-made or AI-suggested content; click it to see what the AI did." },
  "use": {
    "vi": ["Đoạn tóm tắt báo cáo do trợ lý AI viết", "Trường form AI điền sẵn (kèm at-field--ai)", "Câu trả lời của AI đặt ngoài khung chat"],
    "en": ["A report summary written by the AI assistant", "A form field the AI filled in (with at-field--ai)", "AI answers shown outside the chat"]
  },
  "avoid": {
    "vi": ["Nội dung người dùng tự viết, kể cả khi đã sửa bản AI gợi ý", "Giải thích chung không liên quan AI (dùng toggletip)", "Chữ \"AI\" trong tiêu đề thay cho nhãn"],
    "en": ["Content people wrote, including an AI draft they have edited", "Explanations that are not about AI (use toggletip)", "The word \"AI\" in a heading instead of the label"]
  },
  "root": "at-ai-label",
  "refs": { "ant": "—", "carbon": "AI label", "mantine": "—" },
  "behavior": "toggletip",
  "noJs": "A native <details>: the explanation opens and closes on click without JS; with JS it is placed to stay on screen and closes on Esc or a click outside.",
  "a11y": [
    "The pill is the <summary> of a <details>, named by aria-label (\"Nội dung do AI tạo: xem giải thích\"), so screen readers hear what it is, not just \"AI\".",
    "The explanation is role=\"note\": what the AI did, when, and a reminder to check it.",
    "The \"AI\" text passes AA on its tinted pill in light and dark.",
    "It is a <details>, which cannot sit inside a <p> (the parser closes the paragraph): put it in a div or a stack row next to the title."
  ],
  "elements": ["trigger"],
  "modifiers": ["sm"],
  "states": [],
  "aria": [
    { "selector": ".at-ai-label__trigger", "requires": ["aria-label"], "message": "The AI label trigger needs aria-label, e.g. \"Nội dung do AI tạo: xem giải thích\"." }
  ],
  "parents": [],
  "mistakes": [
    { "bad": "<span class=\"at-badge\">AI</span>", "good": "<details class=\"at-toggletip at-ai-label\" data-at-toggletip><summary class=\"at-toggletip__trigger at-ai-label__trigger\" aria-label=\"Nội dung do AI tạo: xem giải thích\">AI</summary><div class=\"at-toggletip__content\" role=\"note\">…</div></details>", "why": "A plain badge says AI was involved but not what it did, and screen readers only hear \"AI\"." }
  ],
  "examples": [
    { "id": "basic", "title": { "vi": "Cơ bản", "en": "Basic" }, "file": "basic.html", "interactive": true },
    { "id": "states", "title": { "vi": "Trong form và tin nhắn", "en": "In a form and a message" }, "file": "states.html", "interactive": true },
    { "id": "longtext", "title": { "vi": "Chữ dài", "en": "Long text" }, "file": "longtext.html", "longText": true, "interactive": true }
  ]
});
