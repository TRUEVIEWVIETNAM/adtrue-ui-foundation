import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "hover-card",
  "title": {
    "vi": "Thẻ khi rê chuột",
    "en": "Hover card"
  },
  "summary": {
    "vi": "Thông tin thêm hiện khi rê chuột hoặc focus vào một liên kết.",
    "en": "Extra details shown when a link is hovered or focused."
  },
  "use": {
    "vi": [
      "Xem nhanh màn hình, người dùng, chiến dịch từ một liên kết"
    ],
    "en": [
      "Previewing a screen, user or campaign from a link"
    ]
  },
  "avoid": {
    "vi": [
      "Nội dung cần bấm vào (dùng popover)",
      "Chú thích một dòng (dùng tooltip)"
    ],
    "en": [
      "Interactive content (use popover)",
      "One-line hints (use tooltip)"
    ]
  },
  "root": "at-hover-card",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Thẻ xem nhanh khi rê chuột lên tên màn hình hay người; gần Popover mở khi hover của Ant.", "en": "A quick preview card on hovering a screen or person name; close to Ant's hover Popover." } },
  "mantine": "core/hover-card",
  "group": "feedback",
  "noJs": "Only the link remains; the dropdown stays hidden.",
  "a11y": [
    "Opens on hover and on keyboard focus after 150 ms, closes on leave or Esc; focus is not moved into it.",
    "Keep the dropdown text-only: it is not reachable without a pointer or focus on the link."
  ],
  "elements": [
    "target",
    "dropdown"
  ],
  "behavior": "hover-card",
  "aria": [
    {
      "selector": ".at-hover-card__dropdown",
      "requires": [
        "aria-label|aria-labelledby"
      ],
      "message": "hover card dropdown needs a name"
    }
  ],
  "modifiers": [],
  "states": [],
  "parents": [],
  "mistakes": [
    {
      "bad": "<p>Màn hình <span class=\"at-hover-card\">…<div class=\"at-hover-card__dropdown\">…</div></span></p>",
      "good": "<div>Màn hình <span class=\"at-hover-card\">…<div class=\"at-hover-card__dropdown\">…</div></span></div>",
      "why": "The dropdown is a <div>: inside a <p> the browser closes the paragraph early (and React reports a hydration error)."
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
