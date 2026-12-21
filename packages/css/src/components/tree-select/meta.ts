import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "tree-select",
  "group": "input",
  "title": { "vi": "Tree select", "en": "Tree select" },
  "summary": { "vi": "Chọn nhiều mục trong dữ liệu nhiều tầng ngay trong một ô của form: cây checkbox trong popup, có tìm.", "en": "Pick several items of a hierarchy in one form field: a checkbox tree in a popup, with search." },
  "use": {
    "vi": ["Chọn màn hình theo Tỉnh/Thành → Toà nhà → Màn hình cho một chiến dịch", "Chọn cả một nhánh (cả Hà Nội) bằng một lần tick"],
    "en": ["Picking screens by province → building → screen for a campaign", "Picking a whole branch (all of \"Hà Nội\") with one tick"]
  },
  "avoid": {
    "vi": ["Danh sách phẳng (dùng multi-select)", "Chọn một mục cuối trong cây sâu (dùng cascader)", "Cây là nội dung chính của trang, không nằm trong form (dùng tree)", "Cần rà lại danh sách đã chọn dài hàng trăm mục (dùng transfer)", "Hơn khoảng 500 mục mà không có data-at-remote"],
    "en": ["A flat list (use multi-select)", "One leaf of a deep tree (use cascader)", "The tree is the page's main content, not a form field (use tree)", "Reviewing a selection of hundreds of items (use transfer)", "More than about 500 items without data-at-remote"]
  },
  "root": "at-tree-select",
  "refs": { "ant": "TreeSelect", "carbon": "—" },
  "behavior": "tree-select",
  "noJs": "The control (data-at-js-only) stays hidden; the checkbox tree sits on the page and submits the ticked leaves as name[].",
  "a11y": [
    "The trigger is a button with role=\"combobox\", aria-haspopup=\"tree\" and aria-expanded, named by the field label; the tags sit beside it so each remove button stays a button of its own.",
    "Enter, Space or ArrowDown opens and focuses the search; ArrowDown moves into the tree, where the tree's own keys work (arrows, Space ticks); Esc closes and returns focus to the trigger; Backspace in an empty search drops the last tag.",
    "A fully ticked branch shows as one tag (\"Hà Nội (3)\"); more than 3 tags fold into \"+N\"; \"Không tìm thấy\" is a role=status line."
  ],
  "elements": ["control", "tags", "more", "trigger", "placeholder", "content", "search", "empty"],
  "modifiers": [],
  "states": [
    { "id": "disabled", "attr": "disabled", "meaning": "On the trigger (and the tree's checkboxes): the field cannot change" },
    { "id": "readonly", "attr": "aria-readonly", "values": ["true"], "meaning": "On the trigger: tags are readable, the popup does not open, tags have no remove button. The tree's checkboxes are disabled (they cannot change before JS runs) and a hidden input per pick keeps the value in the form" },
    { "id": "invalid", "attr": "aria-invalid", "values": ["true"], "meaning": "On the trigger, with an at-field__error linked by aria-describedby" },
    { "id": "loading", "attr": "aria-busy", "values": ["true"], "meaning": "On the content while remote results (data-at-remote) load" }
  ],
  "aria": [
    { "selector": ".at-tree-select .at-tree", "requires": ["aria-label|aria-labelledby"], "message": "The tree in a tree select needs a name: without JS it is the field." },
    { "selector": ".at-tree-select__trigger", "requires": ["role", "aria-haspopup", "aria-expanded"], "message": "The tree select trigger needs role=\"combobox\", aria-haspopup=\"tree\" and aria-expanded." }
  ],
  "parents": [],
  "mistakes": [
    { "bad": "<select multiple>…120 màn hình, tên toà nhà lặp lại trong từng dòng…</select>", "good": "<div class=\"at-tree-select\" data-at-tree-select>…cây Tỉnh/Thành → Toà nhà → Màn hình…</div>", "why": "A flat list repeats the hierarchy in every row and cannot pick a whole branch." }
  ],
  "examples": [
    { "id": "basic", "title": { "vi": "Cơ bản", "en": "Basic" }, "file": "basic.html", "interactive": true },
    { "id": "states", "title": { "vi": "Trạng thái", "en": "States" }, "file": "states.html", "interactive": true },
    { "id": "longtext", "title": { "vi": "Chữ dài", "en": "Long text" }, "file": "longtext.html", "longText": true, "interactive": true }
  ]
});
