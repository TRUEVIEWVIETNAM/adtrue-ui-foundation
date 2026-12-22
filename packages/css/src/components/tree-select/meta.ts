import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "tree-select",
  "group": "input",
  "title": { "vi": "Tree select", "en": "Tree select" },
  "summary": { "vi": "Chọn nhiều mục, hoặc một mục, trong dữ liệu nhiều tầng ngay trong một ô của form: cây trong popup, có tìm.", "en": "Pick several items of a hierarchy, or one, in one form field: a tree in a popup, with search." },
  "use": {
    "vi": ["Chọn màn hình theo Tỉnh/Thành → Toà nhà → Màn hình cho một chiến dịch", "Chọn cả một nhánh (cả Hà Nội) bằng một lần tick", "Chọn tầng / khu / vị trí cho chiến dịch: chọn một tầng là chính tầng đó, gồm cả màn hình thêm sau (data-at-tree-check=\"node\")", "Chọn một thư mục ở bất kỳ cấp nào, ví dụ thư mục media lồng nhiều cấp (data-at-tree-select=\"single\")"],
    "en": ["Picking screens by province → building → screen for a campaign", "Picking a whole branch (all of \"Hà Nội\") with one tick", "Picking floors, zones or spots for a campaign: a picked floor is the floor itself, with the screens added to it later (data-at-tree-check=\"node\")", "Picking one folder at any level, such as nested media folders (data-at-tree-select=\"single\")"]
  },
  "avoid": {
    "vi": ["Danh sách phẳng (dùng multi-select)", "Chọn một mục cuối trong cây sâu (dùng cascader)", "Cây là nội dung chính của trang, không nằm trong form (dùng tree)", "Cần rà lại danh sách đã chọn dài hàng trăm mục (dùng transfer)", "Hơn khoảng 500 mục mà không có data-at-remote"],
    "en": ["A flat list (use multi-select)", "One leaf of a deep tree (use cascader)", "The tree is the page's main content, not a form field (use tree)", "Reviewing a selection of hundreds of items (use transfer)", "More than about 500 items without data-at-remote"]
  },
  "root": "at-tree-select",
  "refs": { "ant": "TreeSelect", "carbon": "—" },
  "behavior": "tree-select",
  "noJs": "The control (data-at-js-only) stays hidden; the checkbox tree sits on the page and submits the ticked leaves as name[]. In a \"node\" tree the server drops the descendants of a ticked node; a single one is a radio tree that submits one value.",
  "a11y": [
    "The trigger is a button with role=\"combobox\", aria-haspopup=\"tree\" and aria-expanded, named by the field label; the tags sit beside it so each remove button stays a button of its own.",
    "Enter, Space or ArrowDown opens and focuses the search; ArrowDown moves into the tree, where the tree's own keys work (arrows, Space ticks); Esc closes and returns focus to the trigger; Backspace in an empty search drops the last tag.",
    "A fully ticked branch shows as one tag (\"Hà Nội (3)\"); more than 3 tags fold into \"+N\"; \"Không tìm thấy\" is a role=status line.",
    "data-at-tree-check=\"node\" on the tree: each ticked node is one tag with its own label, without a count. With data-at-remote return each match inside its ancestors: a result that comes alone, and was never shown under its parent, cannot be known to belong to a picked node, so the server still drops descendants of a picked one.",
    "All boxes of one tree share one name and each value is unique in the tree (building-1, floor-1, not 1 and 1): picks are kept by value and sent under that name.",
    "data-at-tree-select=\"single\" on the root, data-at-tree-check=\"single\" on the tree, one radio per node with the same name: the trigger shows the path (\"Media › 2026 › Tết\") in at-tree-select__value. A leaf or a radio (click), Space on any row or Enter on a leaf picks and closes; a group's name, or Enter on it, only opens the branch. The picked row has aria-selected. There is no clear button: give an optional field a first node with value=\"\" (\"Mọi thư mục\"). Radios group by name inside a form, or in the whole page without one: give each single tree select its own form or its own name."
  ],
  "elements": ["control", "tags", "more", "trigger", "placeholder", "value", "path", "name", "content", "search", "empty"],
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
    { "id": "node", "title": { "vi": "Chọn đúng một nút", "en": "Pick a node" }, "file": "node.html", "interactive": true },
    { "id": "single", "title": { "vi": "Chọn một", "en": "Single node" }, "file": "single.html", "interactive": true },
    { "id": "longtext", "title": { "vi": "Chữ dài", "en": "Long text" }, "file": "longtext.html", "longText": true, "interactive": true }
  ]
});
