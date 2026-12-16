import { defineComponent } from "../../registry/define";

export default defineComponent({
  name: "radio-card",
  group: "input",
  title: { vi: "Thẻ chọn một", en: "Radio card" },
  summary: {
    vi: "Lựa chọn một trong nhiều, mỗi lựa chọn có tiêu đề và mô tả; cả thẻ bấm được.",
    en: "Pick one of several options, each with a title and a description; the whole card is clickable.",
  },
  use: {
    vi: ["Mỗi lựa chọn cần một dòng giải thích (vai trò, gói dịch vụ)", "2–6 lựa chọn"],
    en: ["Each option needs a line of explanation (roles, plans)", "2–6 options"],
  },
  avoid: {
    vi: ["Lựa chọn ngắn tự hiểu (dùng radio)", "Nhiều hơn 6 lựa chọn (dùng select)"],
    en: ["Short self-explanatory options (use radio)", "More than six options (use select)"],
  },
  root: "at-radio-card",
  mantine: "core/radio",
  noJs: "Fully static: a native radio inside a label; the checked look comes from :has(:checked).",
  a11y: [
    "The whole card is the <label>, so a click anywhere selects it and the title and description are part of the input's name.",
    "Group cards in <fieldset class=\"at-radio-card__group\"> with a <legend>.",
    "Keyboard: Tab enters the group, arrow keys move the selection; focus shows a ring around the card.",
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
    { bad: "A card with only a title", good: "Title plus a one-line description", why: "Without a description a plain radio is lighter and clearer." },
  ],
  examples: [
    { id: "basic", title: { vi: "Cơ bản", en: "Basic" }, file: "basic.html" },
    { id: "states", title: { vi: "Trạng thái", en: "States" }, file: "states.html" },
    { id: "longtext", title: { vi: "Chữ dài", en: "Long text" }, file: "longtext.html", longText: true },
  ],
});
