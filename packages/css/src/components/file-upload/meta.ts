import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "file-upload",
  "group": "input",
  "title": {
    "vi": "Tải file lên",
    "en": "File upload"
  },
  "summary": {
    "vi": "Vùng kéo thả file, kiểm tra định dạng và dung lượng, danh sách file kèm tiến độ.",
    "en": "Drop zone with type and size checks and a file list with progress."
  },
  "use": {
    "vi": [
      "Tải video, ảnh lên thư viện media"
    ],
    "en": [
      "Upload videos and images to the media library"
    ]
  },
  "avoid": {
    "vi": [
      "Một file nhỏ trong form dài (dùng input file thường)"
    ],
    "en": [
      "A single small file in a long form (use a plain file input)"
    ]
  },
  "root": "at-upload",
  "mantine": "core/file-input",
  "a11y": [
    "The zone is the input's <label>; errors are announced with role=alert."
  ],
  "elements": [
    "zone",
    "text",
    "browse",
    "hint",
    "input",
    "error",
    "list",
    "file",
    "name",
    "size",
    "remove"
  ],
  "requiredStates": ["loading"],
  "states": [
    {
      "id": "custom", "attr": "data-state",
      "values": [
        "dragover"
      ],
      "meaning": "A file is being dragged over the zone"
    }
  ],
  "aria": [
    {
      "selector": ".at-upload__input",
      "requires": [
        "id",
        "aria-describedby"
      ],
      "message": "file input needs an id (for the zone label) and aria-describedby for hint and error"
    }
  ],
  "behavior": "upload",
  "noJs": "The native file input inside the zone label still opens the picker and submits with the form.",
  "modifiers": [],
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
