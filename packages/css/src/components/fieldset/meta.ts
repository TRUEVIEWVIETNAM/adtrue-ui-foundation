import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "fieldset",
  "title": {
    "vi": "Nhóm trường",
    "en": "Fieldset"
  },
  "summary": {
    "vi": "Khung gom các trường liên quan, có tiêu đề (legend).",
    "en": "Groups related fields under a legend."
  },
  "use": {
    "vi": [
      "Chia form dài thành các phần"
    ],
    "en": [
      "Splitting a long form into sections"
    ]
  },
  "avoid": {
    "vi": [
      "Một nhóm checkbox / radio (dùng nhóm của chính component đó)"
    ],
    "en": [
      "One checkbox / radio group (use that component's own group)"
    ]
  },
  "root": "at-fieldset",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Nhóm các ô của form kèm legend; Ant và Carbon dùng Form và FormGroup cho việc này.", "en": "Groups form fields under a legend; Ant and Carbon use Form and FormGroup for this." } },
  "mantine": "core/fieldset",
  "group": "input",
  "noJs": "Fully static.",
  "a11y": [
    "Native <fieldset> + <legend> names the group for screen readers."
  ],
  "elements": [
    "legend"
  ],
  "aria": [],
  "modifiers": [
    "filled",
    "unstyled"
  ],
  "stateExemptions": [{ "id": "readonly", "reason": {"vi": "HTML không có fieldset chỉ đọc; đặt readonly trên từng control.", "en": "HTML has no read-only fieldset; set readonly on each control."} }],
  "states": [
    { "id": "disabled", "attr": "disabled", "meaning": "Every control inside is disabled by the browser; the legend is muted" },
    { "id": "invalid", "attr": "aria-invalid", "values": ["true"], "meaning": "A group with a wrong value (a radio or checkbox set): danger border, reason in at-field__error" }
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
