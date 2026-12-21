import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "select",
  "title": {
    "vi": "Chọn",
    "en": "Select"
  },
  "summary": {
    "vi": "Danh sách chọn gốc của trình duyệt, có mũi tên theo màu chữ.",
    "en": "The browser's native select with a theme-colored arrow."
  },
  "use": {
    "vi": [
      "Chọn một trong 5–15 lựa chọn"
    ],
    "en": [
      "Pick one of 5–15 options"
    ]
  },
  "avoid": {
    "vi": [
      "Hơn 15 lựa chọn hoặc cần tìm (dùng combobox)", "Lựa chọn nhiều tầng, chọn một mục cuối (dùng cascader)"],
    "en": [
      "More than 15 options or search (use combobox)", "Options in several levels, picking one leaf (use cascader)"]
  },
  "root": "at-select",
  "refs": { "ant": "Select", "carbon": ["Dropdown", "Select"] },
  "mantine": "core/native-select",
  "group": "input",
  "noJs": "Fully static (native control). A read-only select (aria-readonly=\"true\") needs @adtrue/js to block changes; without it, render the value as read-only text (at-input readonly).",
  "a11y": [],
  "modifiers": [
    "sm",
    "lg",
    "xs",
    "xl"
  ],
  "elements": [
    "control"
  ],
  "states": [
    { "id": "success", "attr": "data-validation", "values": ["success"], "meaning": "Checked and fine: success border; say so in at-field__hint data-validation=\"success\"" },
    { "id": "warning", "attr": "data-validation", "values": ["warning"], "meaning": "Accepted but worth a look: warning border; say why in at-field__hint data-validation=\"warning\"" },
    { "id": "readonly", "attr": "aria-readonly", "values": ["true"], "meaning": "Read-only: aria-readonly on the native select (it has no readonly); @adtrue/js blocks changes, the arrow is hidden" },
    { "id": "disabled", "attr": "disabled", "meaning": "Cannot be changed; muted" },
    {
      "id": "invalid", "attr": "aria-invalid",
      "values": [
        "true"
      ],
      "meaning": "Value has an error"
    }
  ],
  "aria": [
    {
      "selector": ".at-input, .at-textarea, .at-select__control",
      "requires": [
        "id|aria-label|aria-labelledby"
      ],
      "message": "form control needs a <label for> (id) or aria-label"
    }
  ],
  "parents": [],
  "mistakes": [
    {
      "bad": "A bare at-select in a filter row, or a product rule for its width",
      "good": "Wrap it in at-field; in at-stack--row a select field stops at 16rem",
      "why": "Outside a row the select is full width; in a row its field grows with the longest option, so the row caps it at 16rem."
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
