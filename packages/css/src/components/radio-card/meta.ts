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
  refs: { "ant": "—", "carbon": "—", "own": { "vi": "Lựa chọn một dạng thẻ, mỗi thẻ có dòng mô tả; Ant và Carbon không có (Carbon có Selectable tile gần giống).", "en": "Single choice as cards, each with a description line; Ant and Carbon have none (Carbon's selectable tile is close)." } },
  mantine: "core/radio",
  noJs: "Fully static: a native radio inside a label; the checked look comes from :has(:checked). Read-only needs @adtrue/js to block changes; without it the control still changes on screen, so the server must ignore the submitted value. On pages without JS, show the value as text (description-list) instead of a control.",
  a11y: [
    "The whole card is the <label>, so a click anywhere selects it and the title and description are part of the input's name.",
    "Group cards in <fieldset class=\"at-radio-card__group\"> with a <legend>.",
    "Keyboard: Tab enters the group, arrow keys move the selection; focus shows a ring around the card.",
  ],
  elements: ["input", "indicator", "body", "title", "description", "group", "legend"],
  freeElements: ["group", "legend"],
  aria: [
    { selector: ".at-radio-card__input", requires: [], forbids: ["aria-readonly"], message: "aria-readonly goes on the radio group (role=\"radiogroup\"), not on a radio" },
    { selector: ".at-radio-card__group[aria-readonly=\"true\"]", requires: ["role"], message: "a read-only radio group needs role=\"radiogroup\"" }
  ],
  modifiers: [],
  states: [
    { id: "invalid", attr: "aria-invalid", values: ["true"], meaning: "Wrong value: aria-invalid on the group; danger border on every option, reason in at-field__error" },
    { id: "readonly", attr: "aria-readonly", values: ["true"], meaning: "Read-only: aria-readonly on the group with role=\"radiogroup\" (a radio cannot carry it); keeps the selection, no hover; @adtrue/js blocks changes" },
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
