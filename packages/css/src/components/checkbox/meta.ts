import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "checkbox",
  "title": {
    "vi": "Ô chọn",
    "en": "Checkbox"
  },
  "summary": {
    "vi": "Chọn hoặc bỏ chọn một mục; hỗ trợ trạng thái chọn một phần.",
    "en": "Select or clear an item; supports the indeterminate state."
  },
  "use": {
    "vi": [
      "Chọn nhiều mục độc lập"
    ],
    "en": [
      "Selecting several independent items"
    ]
  },
  "avoid": {
    "vi": [
      "Bật / tắt có hiệu lực ngay (dùng switch)"
    ],
    "en": [
      "On/off that applies immediately (use switch)"
    ]
  },
  "root": "at-checkbox",
  "refs": { "ant": "Checkbox", "carbon": "Checkbox" },
  "mantine": "core/checkbox",
  "group": "input",
  "noJs": "Fully static (native control). Read-only needs @adtrue/js to block changes; without it the control still changes on screen, so the server must ignore the submitted value. On pages without JS, show the value as text (description-list) instead of a control.",
  "a11y": [
    "The native input stays in the DOM (visually hidden) so keyboard and screen readers work.",
    "Several checkboxes answering one question go in <fieldset class=\"at-checkbox__group\"> with <legend class=\"at-checkbox__legend\"> (React: CheckboxGroup); give them one name and a value each."
  ],
  "freeElements": ["group", "legend"],
  "elements": [
    "input",
    "box",
    "label",
    "group",
    "legend"
  ],
  "states": [
    { "id": "invalid", "attr": "aria-invalid", "values": ["true"], "meaning": "Wrong value: aria-invalid on the input; danger border, reason in at-field__error" },
    { "id": "readonly", "attr": "aria-readonly", "values": ["true"], "meaning": "Read-only: aria-readonly on the input; keeps the selection with a read-only fill, no hover; @adtrue/js blocks changes" },
    { "id": "disabled", "attr": "disabled", "meaning": "Cannot be changed; muted" },
    {
      "id": "selected", "attr": "checked",
      "meaning": "Selected"
    },
    {
      "id": "indeterminate", "attr": "indeterminate",
      "meaning": "Partly selected (set by JS)"
    }
  ],
  "modifiers": [
    "sm",
    "lg"
  ],
  "aria": [],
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
      "id": "group",
      "title": {
        "vi": "Nhóm ô chọn",
        "en": "Checkbox group"
      },
      "file": "group.html"
    }
  ]
});
