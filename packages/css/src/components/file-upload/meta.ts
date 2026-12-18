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
  "refs": { "ant": "Upload", "carbon": "File uploader" },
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
  "stateExemptions": [{ "id": "readonly", "reason": {"vi": "Ô chọn file không có chế độ chỉ đọc (HTML bỏ qua readonly với type=file, ARIA không cho aria-readonly). File đã có thì hiển thị bằng danh sách hoặc description-list, không kèm vùng thả.", "en": "A file input has no read-only mode (HTML ignores readonly on type=file, ARIA forbids aria-readonly there). Show files already attached as a list or description list, without a drop zone."} }],
  "states": [
    { "id": "disabled", "attr": "disabled", "meaning": "Disabled: on the input; the zone is muted, does not open the picker and ignores drops (@adtrue/js)" },
    { "id": "invalid", "attr": "aria-invalid", "values": ["true"], "meaning": "Wrong or missing file: aria-invalid on the input; danger border on the drop zone, reason in at-field__error" },
    { "id": "loading", "attr": "aria-busy", "values": ["true"], "meaning": "A file row still uploading: aria-busy on at-upload__file; a spinner replaces the remove button, the progress bar stays" },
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
