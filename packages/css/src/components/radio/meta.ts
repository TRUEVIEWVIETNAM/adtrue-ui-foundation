import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "radio",
  "title": {
    "vi": "Nút chọn một",
    "en": "Radio"
  },
  "summary": {
    "vi": "Chọn đúng một trong vài lựa chọn.",
    "en": "Pick exactly one of a few options."
  },
  "use": {
    "vi": [
      "2–5 lựa chọn cần thấy hết"
    ],
    "en": [
      "2–5 options that should all be visible"
    ]
  },
  "avoid": {
    "vi": [
      "Nhiều lựa chọn (dùng select)"
    ],
    "en": [
      "Many options (use select)"
    ]
  },
  "root": "at-radio",
  "refs": { "ant": "Radio", "carbon": "Radio button" },
  "mantine": "core/radio",
  "group": "input",
  "noJs": "Fully static (native control). Read-only needs @adtrue/js to block changes; without it the control still changes on screen, so the server must ignore the submitted value. On pages without JS, show the value as text (description-list) instead of a control.",
  "a11y": [
    "Group radios in <fieldset class=\"at-radio__group\"> with a <legend>."
  ],
  "freeElements": ["group", "legend"],
  "elements": [
    "input",
    "box",
    "label",
    "group",
    "legend"
  ],
  "extraClasses": [],
  "aria": [
    {"selector": ".at-radio__input", "requires": [], "forbids": ["aria-readonly"], "message": "aria-readonly goes on the radio group (role=\"radiogroup\"), not on a radio"},
    {"selector": ".at-radio__group[aria-readonly=\"true\"]", "requires": ["role"], "message": "a read-only radio group needs role=\"radiogroup\""},
    {
      "selector": ".at-radio__group:not(fieldset)",
      "requires": [
        "role"
      ],
      "message": "radio groups use <fieldset> or role=radiogroup"
    }
  ],
  "modifiers": [
    "sm",
    "lg"
  ],
  "states": [
    { "id": "invalid", "attr": "aria-invalid", "values": ["true"], "meaning": "Wrong value: aria-invalid on the group; danger border on every option, reason in at-field__error" },
    { "id": "readonly", "attr": "aria-readonly", "values": ["true"], "meaning": "Read-only: aria-readonly on the group with role=\"radiogroup\" (a radio cannot carry it); keeps the selection, no hover; @adtrue/js blocks changes" },
    { "id": "disabled", "attr": "disabled", "meaning": "Cannot be chosen; muted" }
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
