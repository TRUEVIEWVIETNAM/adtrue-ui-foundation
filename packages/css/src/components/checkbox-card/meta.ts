import { defineComponent } from "../../registry/define";

export default defineComponent({
  name: "checkbox-card",
  group: "input",
  title: { vi: "Thẻ chọn nhiều", en: "Checkbox card" },
  summary: {
    vi: "Bật / tắt từng lựa chọn độc lập, mỗi lựa chọn có tiêu đề và mô tả; cả thẻ bấm được.",
    en: "Turn independent options on or off, each with a title and a description; the whole card is clickable.",
  },
  use: {
    vi: ["Nhiều lựa chọn độc lập cần giải thích (kênh thông báo, tính năng)"],
    en: ["Several independent options that need explaining (notification channels, features)"],
  },
  avoid: {
    vi: ["Một công tắc áp dụng ngay (dùng switch)", "Danh sách dài (dùng checkbox hoặc multi-select)"],
    en: ["A setting that applies at once (use switch)", "Long lists (use checkbox or multi-select)"],
  },
  root: "at-checkbox-card",
  mantine: "core/checkbox",
  noJs: "Fully static: a native checkbox inside a label; the checked look comes from :has(:checked).",
  a11y: [
    "The whole card is the <label>, so a click anywhere selects it and the title and description are part of the input's name.",
    "Group cards in <fieldset class=\"at-checkbox-card__group\"> with a <legend>.",
    "Keyboard: Tab moves between cards, Space toggles; focus shows a ring around the card.",
  ],
  elements: ["input", "indicator", "body", "title", "description", "group", "legend"],
  freeElements: ["group", "legend"],
  aria: [],
  modifiers: [],
  states: [
    { id: "selected", attr: "checked", meaning: "Selected: primary border and light primary background." },
    { id: "disabled", attr: "disabled", meaning: "Cannot be selected; muted, no hover change." },
  ],
  parents: [],
  mistakes: [
    { bad: "A card with only a title", good: "Title plus a one-line description", why: "Without a description a plain checkbox is lighter and clearer." },
  ],
  examples: [
    { id: "basic", title: { vi: "Cơ bản", en: "Basic" }, file: "basic.html" },
    { id: "states", title: { vi: "Trạng thái", en: "States" }, file: "states.html" },
    { id: "longtext", title: { vi: "Chữ dài", en: "Long text" }, file: "longtext.html", longText: true },
  ],
});
