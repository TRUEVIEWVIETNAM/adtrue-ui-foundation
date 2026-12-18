import { defineComponent } from "../../registry/define";

export default defineComponent({
  name: "bottom-nav",
  group: "navigation",
  title: { vi: "Thanh tab dưới đáy", en: "Bottom nav" },
  summary: {
    vi: "Điều hướng chính trên điện thoại: tối đa 5 liên kết cố định ở đáy màn hình, ẩn từ 768px.",
    en: "Main navigation on phones: up to five links fixed to the bottom edge, hidden from 768px.",
  },
  use: {
    vi: ["Sản phẩm dùng nhiều trên điện thoại, có 3–5 trang chính người dùng chuyển qua lại liên tục", "Mục cuối \"Thêm\" mở trang có menu đầy đủ"],
    en: ["Products used a lot on phones, with 3–5 main pages people switch between all the time", "The last item \"Thêm\" (More) opens a page with the full menu"],
  },
  avoid: {
    vi: ["Hơn 5 mục (dùng drawer của app shell)", "Trên máy tính (sidebar đã làm việc này)", "Hành động trong trang (dùng nút)"],
    en: ["More than five items (use the app shell drawer)", "On desktop (the sidebar does this)", "Actions on the page (use buttons)"],
  },
  root: "at-bottom-nav",
  refs: { "ant": "—", "carbon": "—", "own": { "vi": "Thanh điều hướng dưới đáy màn hình điện thoại cho ứng dụng vận hành; Ant và Carbon không có.", "en": "The bottom navigation bar on phones for the operations app; Ant and Carbon have none." } },
  noJs: "Fully static: plain links; the current page carries aria-current=\"page\".",
  a11y: [
    "A <nav> with an aria-label.",
    "The current item has aria-current=\"page\"; every item has a visible label, not only an icon.",
    "Items are at least 44px tall.",
  ],
  elements: ["item", "label", "badge"],
  aria: [
    { selector: ".at-bottom-nav__item[aria-disabled=\"true\"]", requires: ["role"], forbids: ["href"], message: "a disabled link has role=\"link\" (or its own role) and no href (state-debt §5)" },
    { selector: ".at-bottom-nav", requires: ["aria-label|aria-labelledby"], message: "bottom nav needs a name (aria-label)" },
  ],
  modifiers: [],
  states: [
    { id: "disabled", attr: "aria-disabled", values: ["true"], meaning: "Cannot be used: aria-disabled=\"true\" and no href on a link (disabled on a button); muted, not-allowed, no hover" },
    { id: "selected", attr: "aria-current", values: ["page"], meaning: "The page the person is on." },
  ],
  parents: [],
  mistakes: [
    { bad: "Six or more items in .at-bottom-nav", good: "At most five; the last is \"Thêm\" linking to the full menu", why: "Labels get cut and targets get too narrow on a 360px phone." },
    { bad: "Icon-only items", good: "Icon plus a short label (at-bottom-nav__label)", why: "Icons alone are guessed wrong; the label is also the link's accessible name." },
  ],
  examples: [
    { id: "basic", title: { vi: "Năm mục, mục đầu đang chọn", en: "Five items, the first is current" }, file: "basic.html" },
    { id: "states", title: { vi: "Mục khác đang chọn, badge dài", en: "Another item current, long badge" }, file: "states.html" },
    { id: "longtext", title: { vi: "Nhãn dài", en: "Long label" }, file: "longtext.html", longText: true },
    { id: "in-shell", title: { vi: "Trong app shell", en: "Inside the app shell" }, file: "in-shell.html" },
  ],
});
