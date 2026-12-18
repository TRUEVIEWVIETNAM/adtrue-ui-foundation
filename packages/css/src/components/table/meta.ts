import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "table",
  "group": "data",
  "title": {
    "vi": "Bảng dữ liệu",
    "en": "Data table"
  },
  "summary": {
    "vi": "Bảng chữ 14px, sắp xếp, chọn dòng, ẩn/hiện cột; tự chuyển thành thẻ trên điện thoại.",
    "en": "14px table with sorting, row selection and column toggles; becomes cards on phones."
  },
  "use": {
    "vi": [
      "Danh sách nhiều đối tượng có nhiều thuộc tính"
    ],
    "en": [
      "Lists of many items with several attributes"
    ]
  },
  "avoid": {
    "vi": [
      "Một đối tượng (dùng description list)"
    ],
    "en": [
      "A single item (use a description list)"
    ]
  },
  "root": "at-table",
  "refs": { "ant": ["Table", "Table (expandable rows)", "Table (column settings)", "Table (summary row)"], "carbon": ["Data table", "Structured list"] },
  "mantine": "core/table",
  "modifiers": [
    "compact",
    "no-stack",
    "striped",
    "bordered",
    "sticky-header",
    "sticky-first-col",
    "sticky-last-col",
    "resizable",
    "choice"
  ],
  "elements": [
    "toolbar",
    "columns",
    "bulk",
    "bulk-count",
    "select",
    "sort",
    "num",
    "actions",
    "sub",
    "empty",
    "summary",
    "expand",
    "detail",
    "resize",
    "choice"
  ],
  "extraClasses": [
    "at-table-wrap",
    "at-table__num--success",
    "at-table__num--warning",
    "at-table__num--danger"
  ],
  "requiredStates": ["empty", "skeleton", "error"],
  "states": [
    { "id": "skeleton", "attr": "at-skeleton", "meaning": "Loading: aria-busy=\"true\" on the data region, at-skeleton in the shape of the data (3 rows, same row height)" },
    { "id": "error", "attr": "at-alert", "meaning": "Load failed: a danger at-alert with a Retry button (at-btn--sm) in at-alert__body, in place of the data" },
    { "id": "empty", "attr": "at-empty", "meaning": "No data, or the filter left nothing: at-empty inside the data region" },
    {
      "id": "custom", "attr": "aria-sort",
      "values": [
        "none",
        "ascending",
        "descending"
      ],
      "meaning": "Sort state of a column"
    },
    {
      "id": "selected", "attr": "aria-selected",
      "values": [
        "true"
      ],
      "meaning": "Selected row (set by JS)"
    }
  ],
  "aria": [
    {
      "selector": ".at-table__expand",
      "requires": ["aria-expanded", "aria-controls", "aria-label|aria-labelledby"],
      "message": "A row expand button needs aria-expanded, aria-controls on its detail row and a name (\"Lịch phát của Khuyến mãi Tết\")."
    },
    {
      "selector": ".at-table th",
      "requires": [
        "scope"
      ],
      "message": "every th needs scope"
    },
    {
      "selector": ".at-table:not(.at-table--no-stack) tbody tr:not(.at-table__detail) > td:not(.at-table__empty)",
      "requires": [
        "data-label"
      ],
      "message": "cells need data-label so the phone card layout can label them"
    }
  ],
  "behavior": "table",
  "noJs": "Sort headers are links (?sort=…) the server handles, with or without JS. data-at-sort=\"client\" on the wrapper sorts the rows on the page instead (only when every row is there, no pagination); data-at-sort=\"external\" reports at:sort to the framework that owns the rows. Selection checkboxes submit with the form; the bulk bar and the column chooser (data-at-js-only hidden) need JS, and the table behavior reveals the chooser.",
  "a11y": [
    "Give the table a <caption> (visually hidden with at-sr-only if needed).",
    "Sortable headers carry aria-sort.",
    "Row checkboxes have aria-label naming the row.",
    "A choice table (at-table--choice, Carbon structured list) starts each row with a native radio named after the row (aria-label); the radio's label covers the row, so a click anywhere picks it, and arrow keys move the choice. Use it for up to about 10 options compared by a few columns.",
    "Expandable rows: a button.at-table__expand (aria-expanded, aria-controls on the detail row, a name such as \"Lịch phát của Khuyến mãi Tết\") opens a tr.at-table__detail placed right after its row (data-detail-for = the row id) with one cell spanning every column. Without JS the details show and the buttons stay hidden; client sort keeps each detail under its row.",
    "Column settings: at-table--resizable gets a separator handle per th[data-col] (← → 16px, Home to the floor of 64px or 80px for figures, double click resets, hidden on phones). A disabled column toggle marks a required column; the last visible column's toggle locks. data-at-persist=\"<key>\" on the wrapper remembers hidden columns and widths under \"at-table:<key>\"; a [data-at-col-reset] button clears them. Changes emit at:columnschange { hidden, widths }.",
    "A total row is a <tfoot class=\"at-table__summary\"> whose first cell is <th scope=\"row\">; the server computes it (filters and pagination change it). Its cells keep data-col and data-label, so column toggles and stacked cards cover it; with at-table--sticky-header it sticks to the bottom.",
    "A coloured figure (at-table__num--success|warning|danger) keeps its sign (+12, -3) or a header that says what the colour means: colour never carries the meaning alone.",
    "An empty table keeps its header row; the one cell of the empty row is td.at-table__empty with colspan covering every column (it needs no data-label)."
  ],
  "mistakes": [
    {
      "bad": "<td>Online</td> without data-label",
      "good": "<td data-label=\"Trạng thái\">Online</td>",
      "why": "On phones each cell shows its label from data-label."
    },
    {
      "bad": "<td class=\"at-table__num\"><span class=\"at-badge at-badge--danger\">+12</span></td>",
      "good": "<td class=\"at-table__num at-table__num--danger\">+12</td>",
      "why": "Badges are short status labels; a coloured figure keeps the column aligned and still reads as a number."
    },
    {
      "bad": "at-table--sticky-first-col on a table whose first data column can be hidden with a column toggle",
      "good": "Keep the first column always visible; with at-table--sticky-header the wrapper becomes a scroll area at most 70vh tall",
      "why": "The sticky column follows the markup, not the visible columns; a horizontally scrolling wrapper cannot let the header stick to the page, so it scrolls inside its own area."
    },
    {
      "bad": "Pinning the actions column with a product style (position: sticky; right: 0) on a plain at-table",
      "good": "<table class=\"at-table at-table--sticky-last-col\"> with the at-table__actions cell last in every row",
      "why": "The modifier also turns the wrapper into a sideways scroller, gives the pinned cell the row background (hover, selected) and a divider, and leaves phones stacking rows as cards."
    }
  ],
  "parents": [],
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
      "id": "in-card",
      "title": {
        "vi": "Trong thẻ",
        "en": "In a card"
      },
      "file": "in-card.html"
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
      "id": "sticky-first-col",
      "title": {
        "vi": "Cột đầu cố định (vai trò × quyền)",
        "en": "Sticky first column (roles × permissions)"
      },
      "file": "sticky-first-col.html"
    },
    {
      "id": "sticky-last-col",
      "title": {
        "vi": "Cột thao tác ghim bên phải",
        "en": "Sticky actions column"
      },
      "file": "sticky-last-col.html"
    },
    {
      "id": "empty",
      "title": {
        "vi": "Bảng chưa có dữ liệu",
        "en": "Empty table"
      },
      "file": "empty.html"
    },
    {
      "id": "num-tones",
      "title": {
        "vi": "Tô màu con số",
        "en": "Coloured figures"
      },
      "file": "num-tones.html"
    },
    {
      "id": "summary",
      "title": {
        "vi": "Dòng tổng",
        "en": "Summary row"
      },
      "file": "summary.html",
      "interactive": true
    },
    {
      "id": "expandable",
      "title": {
        "vi": "Dòng mở rộng",
        "en": "Expandable rows"
      },
      "file": "expandable.html",
      "interactive": true
    },
    {
      "id": "resizable",
      "title": {
        "vi": "Kéo độ rộng và lưu cột",
        "en": "Resizable and saved columns"
      },
      "file": "resizable.html",
      "interactive": true
    },
    {
      "id": "choice",
      "title": {
        "vi": "Chọn một dòng (structured list)",
        "en": "Pick one row (structured list)"
      },
      "file": "choice.html",
      "interactive": true
    }
  ]
});
