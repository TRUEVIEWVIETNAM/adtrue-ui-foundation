import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "swatch",
  "title": {
    "vi": "Chọn màu",
    "en": "Swatch picker"
  },
  "summary": {
    "vi": "Một hàng ô màu tròn để chọn một màu trong 8 màu phân loại; radio gốc, có tên màu cho trình đọc màn hình.",
    "en": "A row of round colour swatches that picks one of the eight category colours; native radios, each colour named for screen readers."
  },
  "use": {
    "vi": [
      "Chọn một màu cho dữ liệu của người dùng (nhóm màn hình, loại lịch phát)"
    ],
    "en": [
      "Picking one colour for the user's own data (a screen group, a schedule category)"
    ]
  },
  "avoid": {
    "vi": [
      "Nhập màu tự do (mã hex, bảng màu đầy đủ): không hỗ trợ",
      "Màu chỉ để trang trí, không mang nghĩa"
    ],
    "en": [
      "Free colour input (hex codes, a full colour picker): not supported",
      "Colour that is decoration only and carries no meaning"
    ]
  },
  "root": "at-swatch",
  "group": "input",
  "noJs": "Fully static: native radios, arrow keys move the choice.",
  "a11y": [
    "A fieldset with a legend; every swatch has its colour name in at-swatch__label (hidden visually unless at-swatch--labelled), so screen readers say \"Purple, radio, 1 of 8\".",
    "The checked swatch has a ring and a tick, not a colour change alone; the tick uses --at-color-category-on (3:1 or more on every category colour).",
    "Store the category index (1–8), not a hex code: the colours follow the theme."
  ],
  "elements": [
    "legend",
    "item",
    "input",
    "label"
  ],
  "aria": [],
  "modifiers": [
    "labelled"
  ],
  "states": [],
  "parents": [],
  "mistakes": [
    {
      "bad": "at-radio with the input restyled as a coloured dot and no colour name",
      "good": "<label class=\"at-swatch__item\" style=\"--at-swatch: var(--at-color-category-3)\"> with <span class=\"at-swatch__label\">Teal</span>",
      "why": "A dot without a name says nothing to a screen reader or to someone who cannot tell the colours apart."
    },
    {
      "bad": "style=\"--at-swatch: #0e7490\"",
      "good": "style=\"--at-swatch: var(--at-color-category-3)\" and store 3",
      "why": "A hex code freezes the colour; the category token follows the theme and the rest of the product."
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
        "vi": "Khoá, bắt buộc có lỗi",
        "en": "Disabled, required with an error"
      },
      "file": "states.html"
    },
    {
      "id": "labelled",
      "title": {
        "vi": "Hiện tên màu",
        "en": "With colour names"
      },
      "file": "labelled.html"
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
