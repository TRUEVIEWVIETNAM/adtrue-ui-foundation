import { defineComponent } from "../../registry/define";

export default defineComponent({
  name: "divider",
  group: "layout",
  title: { vi: "Đường kẻ", en: "Divider" },
  summary: { vi: "Đường kẻ mảnh 1px tách các nhóm nội dung.", en: "A 1px line that separates groups of content." },
  use: { vi: ["Tách hai nhóm nội dung trong cùng một khối"], en: ["Separate two groups of content inside one block"] },
  avoid: { vi: ["Tách các thẻ đã có viền riêng"], en: ["Between cards that already have their own border"] },
  root: "at-divider",
  refs: { "ant": "Divider", "carbon": "—" },
  mantine: "core/divider",
  modifiers: ["vertical"],
  elements: ["label"],
  freeElements: ["label"],
  states: [],
  aria: [{ selector: ".at-divider--vertical", requires: ["role"], message: "vertical divider needs role=separator" }],
  parents: [],
  noJs: "Fully static.",
  a11y: ["Use <hr> for a thematic break; a decorative vertical divider uses role=separator with aria-orientation=vertical."],
  mistakes: [{ bad: '<div style="border-top:1px solid #eee"></div>', good: '<hr class="at-divider">', why: "Inline borders bypass tokens and dark mode." }],
  examples: [
    { id: "basic", title: { vi: "Cơ bản", en: "Basic" }, file: "basic.html" },
    { id: "states", title: { vi: "Dọc và có nhãn", en: "Vertical and labelled" }, file: "states.html" },
    { id: "longtext", title: { vi: "Nhãn dài", en: "Long label" }, file: "longtext.html", longText: true },
  ],
});
