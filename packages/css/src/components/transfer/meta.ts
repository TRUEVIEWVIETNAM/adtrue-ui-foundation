import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "transfer",
  "group": "input",
  "title": { "vi": "Transfer", "en": "Transfer" },
  "summary": { "vi": "Hai danh sách \"Có thể chọn\" và \"Đã chọn\": gán một tập lớn và xem lại được những gì đã chọn.", "en": "Two lists, \"available\" and \"selected\": assign a large set and review what is selected." },
  "use": {
    "vi": ["Gán hàng chục tới vài trăm màn hình vào một chiến dịch", "Thêm video vào playlist khi cần xem lại danh sách đã chọn"],
    "en": ["Assigning dozens to a few hundred screens to a campaign", "Adding videos to a playlist when the chosen list needs reviewing"]
  },
  "avoid": {
    "vi": ["Dưới khoảng 15 mục (dùng checkbox hoặc multi-select)", "Dữ liệu theo nhánh và chọn theo nhánh là chính (dùng tree-select)", "Thứ tự quan trọng (dùng danh sách kéo thả có drag-handle)", "Hơn khoảng 500 mục mà không có data-at-remote: lọc phía trình duyệt sẽ chậm"],
    "en": ["Under about 15 items (use checkbox or multi-select)", "Hierarchical data picked by branch (use tree-select)", "When order matters (use a sortable list with drag-handle)", "More than about 500 items without data-at-remote: client-side filtering gets slow"]
  },
  "root": "at-transfer",
  "refs": { "ant": "Transfer", "carbon": "—" },
  "behavior": "transfer",
  "noJs": "One list of real checkboxes in a fieldset: the ticked items are the selection and submit as name[].",
  "a11y": [
    "A fieldset with a legend names the whole control; each pane has a heading-like title, a search box named for its pane and a \"Chọn tất cả\" checkbox.",
    "Tab moves through search, select all, the list and the move buttons; in a list ArrowDown / ArrowUp move between checkboxes (roving tabindex), Space marks.",
    "Moving announces \"Đã thêm 3 màn hình\" / \"Đã bỏ 2 màn hình\" in a polite live region; the move buttons are disabled until something is marked."
  ],
  "elements": ["legend", "error", "list", "panes", "pane", "head", "title", "count", "tools", "search", "all", "item", "empty", "moves", "arrow-x", "arrow-y"],
  "modifiers": [],
  "states": [
    { "id": "disabled", "attr": "disabled", "meaning": "The fieldset is disabled: nothing can move and nothing submits" },
    { "id": "invalid", "attr": "aria-invalid", "values": ["true"], "meaning": "On the fieldset, with an at-transfer__error linked by aria-describedby (\"Chọn ít nhất một màn hình\")" },
    { "id": "loading", "attr": "aria-busy", "values": ["true"], "meaning": "On the fieldset while a remote search (data-at-remote) is on its way" }
  ],
  "stateExemptions": [
    { "id": "readonly", "reason": { "vi": "Chỉ xem thì không cần hai ô: render danh sách đã chọn bằng list.", "en": "Read-only needs no two panes: render the selected items as a list." } }
  ],
  "aria": [
    { "selector": "div.at-transfer", "requires": ["aria-labelledby"], "message": "A transfer that is not a fieldset with a legend needs aria-labelledby." }
  ],
  "parents": [],
  "mistakes": [
    { "bad": "<select multiple size=\"12\">…120 màn hình…</select>", "good": "<fieldset class=\"at-transfer\" data-at-transfer>…</fieldset>", "why": "A multiple select needs Ctrl-click, loses the selection on a stray click and does not show what is selected." }
  ],
  "examples": [
    { "id": "basic", "title": { "vi": "Cơ bản", "en": "Basic" }, "file": "basic.html", "interactive": true },
    { "id": "states", "title": { "vi": "Trạng thái", "en": "States" }, "file": "states.html", "interactive": true },
    { "id": "longtext", "title": { "vi": "Chữ dài", "en": "Long text" }, "file": "longtext.html", "longText": true, "interactive": true }
  ]
});
