import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "media-thumb",
  "group": "data",
  "title": {
    "vi": "Ảnh xem trước media",
    "en": "Media thumbnail"
  },
  "summary": {
    "vi": "Ảnh xem trước video / ảnh, tỉ lệ 16:9, vuông hoặc dọc.",
    "en": "Video or image preview in 16:9, square or portrait."
  },
  "use": {
    "vi": [
      "Lưới thư viện media"
    ],
    "en": [
      "Media library grid"
    ]
  },
  "avoid": {
    "vi": [
      "Ảnh minh hoạ trong nội dung"
    ],
    "en": [
      "Illustrations in content"
    ]
  },
  "root": "at-media",
  "noJs": "Fully static.",
  "a11y": [],
  "modifiers": [
    "square",
    "portrait"
  ],
  "elements": [
    "frame",
    "image",
    "badge",
    "title"
  ],
  "aria": [
    {
      "selector": ".at-media__image",
      "requires": [
        "alt"
      ],
      "message": "thumbnail needs alt"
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
