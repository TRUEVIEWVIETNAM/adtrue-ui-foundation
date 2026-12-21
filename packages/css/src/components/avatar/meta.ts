import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "avatar",
  "group": "data",
  "title": {
    "vi": "Ảnh đại diện",
    "en": "Avatar"
  },
  "summary": {
    "vi": "Ảnh hoặc chữ viết tắt của người dùng, ba cỡ.",
    "en": "A user's photo or initials, three sizes."
  },
  "use": {
    "vi": [
      "Người tạo, người sửa, thành viên"
    ],
    "en": [
      "Creator, editor, members"
    ]
  },
  "avoid": {
    "vi": [
      "Logo công ty (dùng ảnh thường)"
    ],
    "en": [
      "Company logos (use a plain image)"
    ]
  },
  "root": "at-avatar",
  "refs": { "ant": "Avatar", "carbon": "—" },
  "mantine": "core/avatar",
  "noJs": "Fully static.",
  "a11y": [],
  "modifiers": [
    "sm",
    "lg"
  ],
  "elements": [
    "image"
  ],
  "extraClasses": [
    "at-avatar-group"
  ],
  "aria": [
    {
      "selector": ".at-avatar:not(:has(img)):not([aria-hidden=\"true\"])",
      "requires": [
        "aria-label|title"
      ],
      "message": "initials avatar needs aria-label"
    },
    {
      "selector": ".at-avatar__image",
      "requires": [
        "alt"
      ],
      "message": "avatar image needs alt"
    }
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
    }
  ]
});
