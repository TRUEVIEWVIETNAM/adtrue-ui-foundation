import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "chip",
  "title": {
    "vi": "Chip",
    "en": "Chip"
  },
  "summary": {
    "vi": "Ô chọn (checkbox / radio) dạng viên thuốc; đổi màu khi được chọn.",
    "en": "Checkbox or radio drawn as a pill; fills when checked."
  },
  "use": {
    "vi": [
      "Chọn vài giá trị ngắn trong form"
    ],
    "en": [
      "Picking a few short values in a form"
    ]
  },
  "avoid": {
    "vi": [
      "Danh sách dài (dùng multi-select)",
      "Bật / tắt một cài đặt (dùng switch)",
      "Hàng chọn một bộ lọc của danh sách, có số đếm (dùng quick-filter)",
      "Điền sẵn giá trị hay dùng cho ô của form (dùng preset)"
    ],
    "en": [
      "Long lists (use multi-select)",
      "Toggling a setting (use switch)",
      "A row that picks one filter of a list, with counts (use quick-filter)",
      "Filling form fields with a common value (use preset)"
    ]
  },
  "root": "at-chip",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Checkbox hoặc radio dạng viên thuốc cho vài lựa chọn ngắn; gần Tag.CheckableTag của Ant.", "en": "Pill-shaped checkbox or radio for a few short options; close to Ant's Tag.CheckableTag." } },
  "mantine": "core/chip",
  "group": "input",
  "noJs": "Fully static: a real checkbox or radio inside the label. Read-only needs @adtrue/js to block changes; without it the control still changes on screen, so the server must ignore the submitted value. On pages without JS, show the value as text (description-list) instead of a control.",
  "a11y": [
    "Filter chips that act at once are <button class=\"at-chip__label\" aria-pressed> inside span.at-chip; URL filters are <a class=\"at-chip__label\" aria-current=\"page\">. Group them in at-chip__list with role=\"group\" (or <nav>) and aria-label.",
    "The native input keeps keyboard and form behavior; wrap several chips in <fieldset class=\"at-chip__group\"> with a <legend>."
  ],
  "freeElements": [
    "group",
    "legend",
    "list"
  ],
  "elements": [
    "input",
    "label",
    "group",
    "legend",
    "list"
  ],
  "aria": [],
  "modifiers": [
    "light",
    "outline",
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "gray",
    "sm",
    "lg"
  ],
  "states": [
    { "id": "invalid", "attr": "aria-invalid", "values": ["true"], "meaning": "Wrong value: aria-invalid on the input; danger border, reason in at-field__error" },
    { "id": "readonly", "attr": "aria-readonly", "values": ["true"], "meaning": "Read-only: aria-readonly on the input; keeps the selection with a read-only fill, no hover; @adtrue/js blocks changes" },
    { "id": "disabled", "attr": "disabled", "meaning": "Cannot be picked; muted" }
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
    },
    {
      "id": "filter-buttons",
      "title": {
        "vi": "Nút lọc",
        "en": "Filter buttons"
      },
      "file": "filter-buttons.html"
    }
  ]
});
