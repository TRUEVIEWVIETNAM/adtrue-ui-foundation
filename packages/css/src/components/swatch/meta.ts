import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "swatch",
  "title": {
    "vi": "Chọn màu",
    "en": "Swatch picker"
  },
  "summary": {
    "vi": "Một hàng ô màu tròn để chọn một màu (8 màu phân loại, hoặc màu riêng của dữ liệu cũ); radio gốc, có tên màu cho trình đọc màn hình.",
    "en": "A row of round colour swatches that picks one colour (the eight category colours, or the stored colours of older data); native radios, each colour named for screen readers."
  },
  "use": {
    "vi": [
      "Chọn một màu cho dữ liệu của người dùng (nhóm màn hình, loại lịch phát)"
    ],
    "en": [
      "Picking one colour for the user's own data (a screen group, a schedule category)"
    ]
  },
  "avoid": {
    "vi": [
      "Nhập màu tự do (ô nhập mã hex, bảng màu đầy đủ): dùng Color picker",
      "Màu chỉ để trang trí, không mang nghĩa"
    ],
    "en": [
      "Free colour input (typing a hex code, a full colour picker): use Color picker",
      "Colour that is decoration only and carries no meaning"
    ]
  },
  "root": "at-swatch",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Chọn một trong 8 màu phân loại dữ liệu; màu tự do dùng Color picker.", "en": "Picks one of the 8 data category colors; a free color uses Color picker." } },
  "group": "input",
  "noJs": "Fully static: native radios, arrow keys move the choice. Read-only needs @adtrue/js to block changes; without it the control still changes on screen, so the server must ignore the submitted value. On pages without JS, show the value as text (description-list) instead of a control.",
  "a11y": [
    "A fieldset with a legend; every swatch has its colour name in at-swatch__label (hidden visually unless at-swatch--labelled), so screen readers say \"Purple, radio, 1 of 8\".",
    "The checked swatch has a ring and a tick, not a colour change alone; the tick uses --at-swatch-on, by default --at-color-category-on (3:1 or more on every category colour).",
    "--at-swatch takes any colour: data that already stores a hex code (#6b3ff2) keeps it. Check the tick against that colour (3:1) and set --at-swatch-on (var(--at-color-text) or #000) on a light one; the ring sits outside the swatch with a gap, so it does not depend on the colour.",
    "For new data store the category index (1–8), not a hex code: the colours follow the theme. To move old data over, map each stored hex once, in a data migration, to the nearest category colour (smallest RGB distance to the light values of --at-color-category-1…8 in ai/tokens.md) and store its index."
  ],
  "elements": [
    "legend",
    "item",
    "input",
    "label"
  ],
  "aria": [
    {"selector": ".at-swatch__input", "requires": [], "forbids": ["aria-readonly"], "message": "aria-readonly goes on the radio group (role=\"radiogroup\"), not on a radio"},
    {"selector": ".at-swatch[aria-readonly=\"true\"]", "requires": ["role"], "message": "a read-only radio group needs role=\"radiogroup\""}
  ],
  "modifiers": [
    "labelled"
  ],
  "stateExemptions": [{ "id": "invalid", "reason": {"vi": "Chỉ chọn trong bảng màu cố định nên không có giá trị sai.", "en": "Picks from a fixed palette, so there is no wrong value."} }],
  "states": [
    { "id": "readonly", "attr": "aria-readonly", "values": ["true"], "meaning": "Read-only: aria-readonly on the group with role=\"radiogroup\" (a radio cannot carry it); keeps the selection, no hover; @adtrue/js blocks changes" },
    { "id": "disabled", "attr": "disabled", "meaning": "Colour cannot be picked; muted" }
  ],
  "parents": [],
  "mistakes": [
    {
      "bad": "at-radio with the input restyled as a coloured dot and no colour name",
      "good": "<label class=\"at-swatch__item\" style=\"--at-swatch: var(--at-color-category-3)\"> with <span class=\"at-swatch__label\">Teal</span>",
      "why": "A dot without a name says nothing to a screen reader or to someone who cannot tell the colours apart."
    },
    {
      "bad": "style=\"--at-swatch: #f5c518\" with the default white tick",
      "good": "style=\"--at-swatch: #f5c518; --at-swatch-on: #000\"",
      "why": "A white tick on a light colour is under 3:1: the checked state cannot be seen."
    }
  ],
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
        "vi": "Khoá, bắt buộc có lỗi",
        "en": "Disabled, required with an error"
      },
      "file": "states.html"
    },
    {
      "id": "labelled",
      "title": {
        "vi": "Hiện tên màu",
        "en": "With colour names"
      },
      "file": "labelled.html"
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
      "id": "custom",
      "title": {
        "vi": "Màu riêng",
        "en": "Custom colours"
      },
      "file": "custom.html"
    }
  ]
});
