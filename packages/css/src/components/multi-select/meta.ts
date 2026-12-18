import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "multi-select",
  "group": "input",
  "title": {
    "vi": "Chọn nhiều",
    "en": "Multi-select"
  },
  "summary": {
    "vi": "Chọn nhiều giá trị, hiện thành các tag; Backspace xoá tag cuối.",
    "en": "Pick several values shown as tags; Backspace removes the last one."
  },
  "use": {
    "vi": [
      "Chọn nhiều khu vực, nhiều nhóm màn hình"
    ],
    "en": [
      "Pick several regions or screen groups"
    ]
  },
  "avoid": {
    "vi": [
      "Vài lựa chọn ngắn mà form còn chỗ để hiện hết (dùng nhóm checkbox)",
      "Lựa chọn có nhiều tầng (dùng tree-select)",
      "Cần rà lại hàng trăm mục đã chọn (dùng transfer)"
    ],
    "en": [
      "A few short options with room to show them all (use a checkbox group)",
      "Options in a hierarchy (use tree-select)",
      "Reviewing hundreds of picked items (use transfer)"
    ]
  },
  "root": "at-multiselect",
  "refs": { "ant": "Select (multiple)", "carbon": "Multiselect" },
  "mantine": "core/multi-select",
  "a11y": [
    "With JS: input role=combobox; listbox aria-multiselectable=true; tags have remove buttons."
  ],
  "elements": [
    "native",
    "control",
    "input",
    "listbox",
    "option"
  ],
  "aria": [
    {
      "selector": ".at-multiselect__native",
      "requires": [
        "id|aria-label|aria-labelledby"
      ],
      "message": "multi-select needs a label"
    }
  ],
  "behavior": "multiselect",
  "noJs": "A native <select multiple> (Ctrl/⌘-click to pick several). Read-only needs @adtrue/js to block changes; without it the control still changes on screen, so the server must ignore the submitted value. On pages without JS, show the value as text (description-list) instead of a control.",
  "modifiers": [
    "xs",
    "sm",
    "lg",
    "xl"
  ],
  "requiredStates": ["loading"],
  "states": [
    { "id": "loading", "attr": "aria-busy", "values": ["true"], "meaning": "Options loading: aria-busy on at-multiselect; a spinner shows at the end of the box" },
    { "id": "readonly", "attr": "aria-readonly", "values": ["true"], "meaning": "Read-only: aria-readonly on the native select (it has no readonly); tags stay readable, remove buttons hidden, the list does not open" },
    { "id": "disabled", "attr": "disabled", "meaning": "Disabled: on the native select; @adtrue/js disables the text input and the remove buttons; muted box" },
    { "id": "invalid", "attr": "aria-invalid", "values": ["true"], "meaning": "Wrong value: put aria-invalid and aria-describedby on the native select; the behavior mirrors them" }
  ],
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
