import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "tree",
  "group": "data",
  "title": {
    "vi": "Cây",
    "en": "Tree"
  },
  "summary": {
    "vi": "Danh sách phân cấp mở / đóng được, dựng trên <details>.",
    "en": "Expandable hierarchy built on <details>."
  },
  "use": {
    "vi": [
      "Nhóm màn hình theo vùng, thư mục media",
      "Tick đúng một nút ở bất kỳ cấp nào: cả tầng, gồm cả màn hình thêm sau (data-at-tree-check=\"node\")"
    ],
    "en": [
      "Screen groups by region, media folders",
      "Ticking one node at any level: a whole floor, with the screens added to it later (data-at-tree-check=\"node\")"
    ]
  },
  "avoid": {
    "vi": [
      "Danh sách phẳng (dùng list)",
      "Chọn nhiều mục của cây trong một ô của form (dùng tree-select; cần rà lại danh sách đã chọn dài thì dùng transfer)"
    ],
    "en": [
      "Flat lists (use list)",
      "Picking several items of a tree in one form field (use tree-select; to review a long selection use transfer)"
    ]
  },
  "root": "at-tree",
  "refs": { "ant": "Tree", "carbon": "Tree view" },
  "mantine": "core/tree",
  "noJs": "<details>/<summary> expand and collapse; leaves are links.",
  "a11y": [
    "With JS: role=tree/treeitem/group, aria-expanded, aria-level; Arrow keys move, Right/Left expand/collapse.",
    "data-at-tree-check: rows carry aria-checked (true / false / mixed), Space ticks the focused row; the checkboxes leave the tab order and the accessibility tree (the tree is one tab stop). Put a group's checkbox before its <details>, not inside the summary, and give it an aria-label.",
    "data-at-tree-check=\"node\": every node (groups too) has a checkbox with the tree's one name and a value of its own; a tick picks that node, with whatever is added under it later. Its descendants show as included (data-at-included, set by JS: ticked, disabled, not sent; aria-checked=true, aria-disabled=true). Nothing rolls up and no row is mixed. Without JS people can tick a node and its descendants: the server drops the descendants of a ticked node.",
    "data-at-tree-select=\"single\": rows with data-value carry aria-selected; click, Enter or Space picks one and at:change reports its data-value.",
    "Row actions (at-tree__actions) show on hover and keyboard focus, and always on touch screens; each icon button needs an aria-label that names the row."
  ],
  "elements": [
    "item",
    "group",
    "label",
    "children",
    "leaf",
    "check",
    "count",
    "actions"
  ],
  "aria": [
    {
      "selector": ".at-tree",
      "requires": [
        "aria-label|aria-labelledby"
      ],
      "message": "tree needs a name"
    },
    {
      "selector": ".at-tree[data-at-tree-check=\"node\"] .at-tree__check",
      "requires": ["name", "value"],
      "message": "in a data-at-tree-check=\"node\" tree every checkbox, a group's too, is a choice of its own"
    }
  ],
  "behavior": "tree",
  "modifiers": [],
  "requiredStates": ["empty", "skeleton", "error"],
  "states": [
    { "id": "empty", "attr": "at-empty", "meaning": "No data: at-empty in place of the whole list (an empty list means nothing to screen readers)" },
    { "id": "skeleton", "attr": "at-skeleton", "meaning": "Loading: an at-skeleton-group (aria-busy) of text bars in place of the whole list (an empty list means nothing to screen readers)" },
    { "id": "error", "attr": "at-alert", "meaning": "Load failed: a danger at-alert with a Retry button in at-alert__body, in place of the whole list (an empty list means nothing to screen readers)" }
  ],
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
      "id": "check",
      "title": {
        "vi": "Chọn nhiều, thao tác trên hàng",
        "en": "Checks and row actions"
      },
      "file": "check.html"
    },
    {
      "id": "node",
      "title": {
        "vi": "Chọn đúng một nút",
        "en": "Pick a node"
      },
      "file": "node.html"
    },
    {
      "id": "select",
      "title": {
        "vi": "Chọn một nút",
        "en": "Single select"
      },
      "file": "select.html"
    }
  ]
});
