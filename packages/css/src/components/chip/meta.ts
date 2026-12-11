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
      "Bộ lọc nhanh, chọn vài giá trị ngắn"
    ],
    "en": [
      "Quick filters, picking a few short values"
    ]
  },
  "avoid": {
    "vi": [
      "Danh sách dài (dùng multi-select)",
      "Bật / tắt một cài đặt (dùng switch)"
    ],
    "en": [
      "Long lists (use multi-select)",
      "Toggling a setting (use switch)"
    ]
  },
  "root": "at-chip",
  "mantine": "core/chip",
  "group": "input",
  "noJs": "Fully static: a real checkbox or radio inside the label.",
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
      "id": "filter-buttons",
      "title": {
        "vi": "Nút lọc",
        "en": "Filter buttons"
      },
      "file": "filter-buttons.html"
    }
  ]
});
