import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "confirm",
  "group": "overlay",
  "title": {
    "vi": "Xác nhận",
    "en": "Confirm"
  },
  "summary": {
    "vi": "Hộp thoại hỏi lại trước thao tác khó hoàn tác; focus đầu tiên ở nút Huỷ.",
    "en": "Asks before a hard-to-undo action; focus starts on Cancel."
  },
  "use": {
    "vi": [
      "Xoá, gỡ, thao tác không hoàn tác được"
    ],
    "en": [
      "Delete, remove, irreversible actions"
    ]
  },
  "avoid": {
    "vi": [
      "Thông báo thường (dùng alert / toast)"
    ],
    "en": [
      "Plain notices (use alert / toast)"
    ]
  },
  "root": "at-confirm",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Hộp xác nhận trước hành động khó hoàn tác; ở Ant đây là Modal.confirm, ở Carbon là Modal danger.", "en": "Asks before an action that is hard to undo; in Ant it is Modal.confirm, in Carbon a danger Modal." } },
  "mantine": "x/modals",
  "a11y": [
    "role=\"alertdialog\"; put autofocus on the Cancel button.",
    "From code (no markup on the page): await AdtrueUI.confirm({ title, text, danger: true, ok: \"Xoá\" }) builds this dialog, traps focus, returns focus afterwards and resolves true / false; it replaces window.confirm(). await AdtrueUI.alert({ title, text, ok }) shows the same dialog with one OK button (danger: true adds the warning icon) and replaces window.alert(). Both promises settle after the dialog has closed, its exit animation included."
  ],
  "elements": [
    "icon",
    "title",
    "text",
    "actions"
  ],
  "aria": [
    {
      "selector": ".at-confirm",
      "requires": [
        "role",
        "aria-labelledby",
        "aria-describedby"
      ],
      "message": "confirm needs role=alertdialog, a title and a description"
    }
  ],
  "behavior": "dialog",
  "noJs": "Rendered as its own page with the two actions as a form.",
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
