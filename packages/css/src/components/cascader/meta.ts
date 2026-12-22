import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "cascader",
  "group": "input",
  "title": { "vi": "Cascader", "en": "Cascader" },
  "summary": { "vi": "Chọn một mục cuối trong cây sâu cố định, đi qua từng tầng bằng các cột mở dần sang phải.", "en": "Pick one leaf of a fixed, deep tree, one level per column, opening to the right." },
  "use": {
    "vi": ["Ngành hàng → Nhóm → Loại của nhà quảng cáo", "Tỉnh/Thành → Toà nhà khi tạo màn hình"],
    "en": ["An advertiser's industry → group → type", "Province → building when creating a screen"]
  },
  "avoid": {
    "vi": ["Chọn nhiều mục (dùng tree-select)", "Chọn được cả nút giữa, không chỉ mục cuối (dùng tree-select với data-at-tree-select=\"single\")", "Chỉ một tầng (dùng select hoặc combobox)", "Người dùng biết tên mục cuối và muốn gõ thẳng (dùng combobox có nhóm)"],
    "en": ["Picking several items (use tree-select)", "Any node can be the pick, not only a leaf (use tree-select with data-at-tree-select=\"single\")", "A single level (use select or combobox)", "Users know the leaf's name and want to type it (use a combobox with groups)"]
  },
  "root": "at-cascader",
  "refs": { "ant": "Cascader", "carbon": "—", "mantine": "—" },
  "behavior": "cascader",
  "noJs": "One native select per level in a fieldset, each option of a deeper level grouped under its parent (optgroup) and marked data-parent; \"Nạp tầng tiếp\" (at-cascader__next) submits so the server can narrow the next level. With JS the selects and that button hide behind one control.",
  "a11y": [
    "The control is a button with role=\"combobox\", aria-haspopup=\"listbox\" and aria-expanded, named by the legend and the picked path; each column is a listbox named after its level select.",
    "↑ ↓ move in a column; → or Enter on an item with children opens the next column on its first item; ← goes back; Enter on a leaf picks it, closes and returns focus to the control; Esc closes without a change; typing jumps to the item starting with those letters.",
    "An item with children says so to screen readers (\", có mục con\"); picking writes the values into the selects, clearing the levels below a leaf, so the form submits as without JS."
  ],
  "elements": ["legend", "error", "next", "control", "path", "placeholder", "content", "column", "option"],
  "modifiers": [],
  "states": [
    { "id": "disabled", "attr": "disabled", "meaning": "On the fieldset: every level select and the control are disabled" },
    { "id": "readonly", "attr": "aria-readonly", "values": ["true"], "meaning": "On the level selects (native selects have no readonly): the control shows the path, the popup does not open" },
    { "id": "invalid", "attr": "aria-invalid", "values": ["true"], "meaning": "On the fieldset, with an at-cascader__error linked by aria-describedby; the control takes both" }
  ],
  "aria": [
    { "selector": ".at-cascader select", "requires": ["aria-label|aria-labelledby"], "message": "Each level select of a cascader needs its own name (aria-label=\"Nhóm\")." }
  ],
  "parents": [],
  "mistakes": [
    { "bad": "<select>…Bán lẻ - Siêu thị - Tiện lợi, Bán lẻ - Siêu thị - Đại siêu thị, … (mọi đường dẫn trong một danh sách)</select>", "good": "<fieldset class=\"at-cascader\" data-at-cascader>…một select cho mỗi tầng…</fieldset>", "why": "One flat list of every path repeats each parent and grows with every leaf." }
  ],
  "examples": [
    { "id": "basic", "title": { "vi": "Cơ bản", "en": "Basic" }, "file": "basic.html", "interactive": true },
    { "id": "states", "title": { "vi": "Trạng thái", "en": "States" }, "file": "states.html", "interactive": true },
    { "id": "longtext", "title": { "vi": "Chữ dài", "en": "Long text" }, "file": "longtext.html", "longText": true, "interactive": true }
  ]
});
