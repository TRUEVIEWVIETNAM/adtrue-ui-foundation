import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "stack",
  "group": "layout",
  "title": {
    "vi": "Ngăn xếp",
    "en": "Stack"
  },
  "summary": {
    "vi": "Xếp phần tử theo hàng dọc hoặc ngang với khoảng cách theo token.",
    "en": "Lays out items vertically or horizontally with token spacing."
  },
  "use": {
    "vi": [
      "Khoảng cách đều giữa các phần tử",
      "Hàng lọc trộn ô có nhãn và ô không nhãn (tìm kiếm): `at-stack--row at-stack--align-end` để mọi ô chung cạnh dưới; gợi ý / lỗi của field treo dưới ô và hàng tự chừa một dòng"
    ],
    "en": [
      "Even spacing between items",
      "A filter row mixing labelled and unlabelled controls (search): `at-stack--row at-stack--align-end` so every control shares one bottom edge; a field's hint / error hangs under its control and the row reserves one line for it"
    ]
  },
  "avoid": {
    "vi": [
      "Thêm margin thủ công giữa các phần tử"
    ],
    "en": [
      "Hand-written margins between items"
    ]
  },
  "root": "at-stack",
  "refs": { "ant": ["Flex", "Space"], "carbon": "—" },
  "mantine": "core/stack",
  "modifiers": [
    "row",
    "wrap",
    "between",
    "center",
    "align-end",
    "gap-1",
    "gap-2",
    "gap-3",
    "gap-4",
    "gap-6",
    "gap-8"
  ],
  "noJs": "Fully static.",
  "a11y": [
    "Layout only."
  ],
  "elements": [],
  "states": [],
  "aria": [],
  "parents": [],
  "mistakes": [
    {
      "bad": "<div class=\"at-stack at-stack--row\"><form class=\"at-search\">…</form><div class=\"at-field\"><label class=\"at-field__label\">…</label>…</div></div>",
      "good": "<div class=\"at-stack at-stack--row at-stack--align-end\"><form class=\"at-search\">…</form><div class=\"at-field\"><label class=\"at-field__label\">…</label>…</div></div>",
      "why": "A row centres its items by default, so an unlabelled control sits higher than a labelled field; align-end lines up the bottom edges."
    },
    {
      "bad": "<div class=\"at-stack at-stack--row at-stack--align-end\"><div><div class=\"form-item\"><div class=\"at-field\">…</div></div></div></div>",
      "good": "<div class=\"at-stack at-stack--row at-stack--align-end\"><div class=\"at-field\">…</div></div>",
      "why": "Only a field that is a row item, or the last child of one wrapper (such as a <form>), drops its bottom margin and hangs its hint; deeper fields keep 16px and sit too high."
    },
    {
      "bad": "<div class=\"at-stack at-stack--row at-stack--center at-stack--align-end\">",
      "good": "<div class=\"at-stack at-stack--row at-stack--align-end\">",
      "why": "center and align-end set the same property; pick one."
    }
  ],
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
