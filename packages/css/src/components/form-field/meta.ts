import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "form-field",
  "title": {
    "vi": "Trường form",
    "en": "Form field"
  },
  "summary": {
    "vi": "Nhãn, ô nhập, gợi ý và thông báo lỗi đi cùng nhau.",
    "en": "Label, control, hint and error message together."
  },
  "use": {
    "vi": [
      "Mọi ô nhập trong form"
    ],
    "en": [
      "Every control in a form"
    ]
  },
  "avoid": {
    "vi": [
      "Ô tìm kiếm trên thanh công cụ (dùng search)"
    ],
    "en": [
      "Toolbar search (use search)"
    ]
  },
  "root": "at-field",
  "mantine": "core/input",
  "group": "input",
  "noJs": "Fully static (native control).",
  "a11y": [
    "Connect hint and error with aria-describedby; set aria-invalid=\"true\" on error.",
    "The required asterisk is decorative; also set the required attribute."
  ],
  "modifiers": [
    "required"
  ],
  "elements": [
    "label",
    "control",
    "hint",
    "error"
  ],
  "aria": [
    {
      "selector": ".at-field [aria-invalid='true']",
      "requires": [
        "aria-describedby"
      ],
      "message": "invalid control must point to its error with aria-describedby"
    }
  ],
  "stateExemptions": [{ "id": "disabled", "reason": {"vi": "State nằm trên control bên trong; form-field chỉ bọc nhãn và thông báo.", "en": "The state lives on the control inside; form-field only wraps label and message."} },{ "id": "readonly", "reason": {"vi": "State nằm trên control bên trong; form-field chỉ bọc nhãn và thông báo.", "en": "The state lives on the control inside; form-field only wraps label and message."} }],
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
