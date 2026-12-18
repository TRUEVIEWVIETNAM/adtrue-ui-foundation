import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "button-group",
  "title": {
    "vi": "Nhóm nút",
    "en": "Button group"
  },
  "summary": {
    "vi": "Các nút liên quan đặt sát nhau.",
    "en": "Related buttons joined together."
  },
  "use": {
    "vi": [
      "Vài hành động cùng loại (xuất CSV / Excel / PDF)",
      "Chuyển bản ghi trước / sau (record pager): \"2 / 142 lịch chờ\" với hai nút có viền; menu ⋮ là at-icon-btn đứng riêng ở cuối"
    ],
    "en": [
      "A few actions of one kind (export CSV / Excel / PDF)",
      "Previous / next between records (record pager): \"2 / 142\" with two outlined buttons; the ⋮ menu is an at-icon-btn on its own at the end"
    ]
  },
  "avoid": {
    "vi": [
      "Chọn một giá trị (dùng segmented)"
    ],
    "en": [
      "Choosing one value (use segmented)"
    ]
  },
  "root": "at-btn-group",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Các nút liên quan đặt sát nhau; ở Ant và Carbon đây là cách dùng của Button (Space.Compact, ButtonSet).", "en": "Related buttons placed together; Ant and Carbon treat it as a Button layout (Space.Compact, ButtonSet)." } },
  "mantine": "core/button",
  "group": "action",
  "noJs": "Fully static (native control).",
  "a11y": [
    "role=\"group\" with an aria-label."
  ],
  "aria": [
    {
      "selector": ".at-btn-group",
      "requires": [
        "role",
        "aria-label|aria-labelledby"
      ],
      "message": "button group needs role=group and a name"
    }
  ],
  "modifiers": [],
  "elements": [],
  "stateExemptions": [{ "id": "disabled", "reason": {"vi": "Chỉ là khung chứa nút; trạng thái nằm trên từng nút bên trong.", "en": "Only a frame for buttons; the state lives on each button inside."} },{ "id": "loading", "reason": {"vi": "Chỉ là khung chứa nút; nút đang chạy tự mang aria-busy.", "en": "Only a frame for buttons; the running button carries aria-busy itself."} }],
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
      "id": "record-pager",
      "title": {
        "vi": "Chuyển bản ghi trước / sau",
        "en": "Record pager"
      },
      "file": "record-pager.html"
    }
  ]
});
