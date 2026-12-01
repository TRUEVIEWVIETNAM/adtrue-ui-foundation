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
    "With JS: role=combobox, aria-expanded, aria-controls, aria-activedescendant; options role=option."
  ],
  "elements": [
    "input",
    "listbox",
    "option",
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
  "noJs": "<input list> with a <datalist> gives native suggestions.",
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
