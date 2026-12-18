import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "icon-button",
  "title": {
    "vi": "Nút icon",
    "en": "Icon button"
  },
  "summary": {
    "vi": "Nút vuông chỉ có icon, mặc định trong suốt.",
    "en": "A square, icon-only button, transparent by default."
  },
  "use": {
    "vi": [
      "Hành động phụ quen thuộc (sửa, xoá, thêm thao tác)"
    ],
    "en": [
      "Familiar secondary actions (edit, delete, more)"
    ]
  },
  "avoid": {
    "vi": [
      "Hành động chính của trang"
    ],
    "en": [
      "The main action of a page"
    ]
  },
  "root": "at-icon-btn",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Nút chỉ có icon, bắt buộc aria-label và vùng chạm đủ lớn; ở Ant và Carbon đây là một kiểu của Button.", "en": "An icon-only button with a required aria-label and a full touch target; in Ant and Carbon it is a Button option." } },
  "mantine": "core/action-icon",
  "group": "action",
  "noJs": "Fully static (native control).",
  "a11y": [
    "Always give an aria-label; add a tooltip when the icon is not obvious.",
    "Use <button type=\"button\" class=\"at-icon-btn\"> for actions and <a class=\"at-icon-btn\" href=\"…\"> for navigation (edit pages); in a table row the label names the row: aria-label=\"Sửa Vincom LED 01\"."
  ],
  "modifiers": [
    "default",
    "filled",
    "light",
    "outline",
    "subtle",
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "gray",
    "xs",
    "sm",
    "lg",
    "xl"
  ],
  "aria": [
    {
      "selector": ".at-icon-btn",
      "requires": [
        "aria-label|aria-labelledby"
      ],
      "message": "icon-only button needs aria-label"
    }
  ],
  "elements": [],
  "states": [
    { "id": "loading", "attr": "aria-busy", "values": ["true"], "meaning": "Busy: aria-busy on the button; a spinner replaces the icon and the button cannot be pressed again; keep aria-label" },
    { "id": "disabled", "attr": "disabled", "meaning": "Cannot be pressed; muted" }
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
