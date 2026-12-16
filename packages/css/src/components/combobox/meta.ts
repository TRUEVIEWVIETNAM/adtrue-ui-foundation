import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "combobox",
  "group": "input",
  "title": {
    "vi": "Ô chọn có tìm (Autocomplete)",
    "en": "Combobox (Autocomplete)"
  },
  "summary": {
    "vi": "Gõ để lọc danh sách gợi ý; so khớp không dấu.",
    "en": "Type to filter suggestions; diacritic-insensitive."
  },
  "use": {
    "vi": [
      "Chọn một trong nhiều lựa chọn (hơn 15)"
    ],
    "en": [
      "Pick one of many options (15+)"
    ]
  },
  "avoid": {
    "vi": [
      "Ít lựa chọn (dùng select / radio)"
    ],
    "en": [
      "Few options (use select / radio)"
    ]
  },
  "root": "at-combobox",
  "mantine": "core/autocomplete",
  "a11y": [
    "With JS: role=combobox, aria-expanded, aria-controls, aria-activedescendant; options role=option.",
    "Single value (select.at-combobox__native): the built input takes the label text as aria-label; optgroup headings and the \"type more\" row are role=presentation and the keyboard skips them."
  ],
  "elements": [
    "input",
    "native",
    "listbox",
    "group",
    "option",
    "more",
    "match"
  ],
  "aria": [
    {
      "selector": ".at-combobox__input",
      "requires": [
        "id|aria-label|aria-labelledby"
      ],
      "message": "combobox input needs a label"
    }
  ],
  "behavior": "combobox",
  "noJs": "<input list> with a <datalist> gives native suggestions. A select.at-combobox__native stays a plain <select> and submits the same value.",
  "modifiers": [],
  "requiredStates": ["loading"],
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
    },
    {
      "id": "select",
      "title": {
        "vi": "Một giá trị từ select",
        "en": "Single value from a select"
      },
      "file": "select.html"
    }
  ]
});
