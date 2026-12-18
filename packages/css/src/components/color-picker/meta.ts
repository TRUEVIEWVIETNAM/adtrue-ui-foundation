import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "color-picker",
  "group": "input",
  "title": { "vi": "Color picker", "en": "Color picker" },
  "summary": {
    "vi": "Chọn một màu bất kỳ: ô màu dùng bảng chọn của hệ điều hành, ô gõ mã hex, màu gợi ý và cảnh báo tương phản tuỳ chọn.",
    "en": "Picks any colour: a colour box that opens the system colour dialog, a hex field, preset colours and an optional contrast warning."
  },
  "use": {
    "vi": ["Màu thương hiệu của khách hàng", "Màu chữ và màu nền trên layout màn hình (kèm cảnh báo tương phản)"],
    "en": ["A customer's brand colour", "Text and background colours on a screen layout (with the contrast warning)"]
  },
  "avoid": {
    "vi": ["Màu chỉ để phân loại dữ liệu (nhóm màn hình, loại lịch phát): dùng Swatch", "Màu trang trí giao diện của AdTRUE: dùng token", "Trường màu có thể để trống: thêm Checkbox \"Dùng màu riêng\" để bật trường"],
    "en": ["Colour that only sorts data (a screen group, a schedule category): use Swatch", "Decorating the AdTRUE interface itself: use tokens", "A colour that may stay empty: add a \"Dùng màu riêng\" checkbox that turns the field on"]
  },
  "root": "at-color-picker",
  "refs": { "ant": "ColorPicker", "carbon": "—" },
  "mantine": "core/color-input",
  "behavior": "color-picker",
  "noJs": "Only the colour box shows (the hex field, presets and contrast line are data-at-js-only); it opens the system colour dialog, which has its own hex field, and the form still sends a valid #rrggbb.",
  "a11y": [
    "The native colour input carries the field's label (label for, or aria-label in a fieldset) and the name; the hex field and the presets are named by aria-label.",
    "A preset is a button with aria-pressed and an aria-label holding the code and the colour name (\"#5B3CC4 · Tím AdTRUE\"), so the colour is never told by its disc alone.",
    "A wrong hex code sets aria-invalid on the hex field and points aria-describedby at \"Mã màu gồm 6 chữ số hex, ví dụ #5B3CC4\"; the colour keeps its last valid value.",
    "The contrast line (data-at-contrast-with) is aria-live=\"polite\"; under 4.5:1 it warns with an icon and words, it never blocks saving.",
    "A colour input has no empty value: a field that may stay empty needs a \"Dùng màu riêng\" checkbox. Values go to the server lower case (#5b3cc4), as browsers send them; the hex field shows upper case."
  ],
  "elements": ["native", "input", "presets", "preset", "contrast"],
  "modifiers": ["sm", "lg"],
  "states": [
    { "id": "disabled", "attr": "disabled", "meaning": "On the colour input, the hex field and every preset" },
    { "id": "readonly", "attr": "readonly", "meaning": "On the hex field (a colour input ignores readonly, and aria-readonly is not allowed on the wrapper): @adtrue/js turns the presets off and keeps the colour dialog shut. Without JS the colour box still opens, so the server must ignore the value" },
    { "id": "invalid", "attr": "aria-invalid", "values": ["true"], "meaning": "On the hex field while the typed code is wrong (JS), or on the colour input when the server rejects the colour" }
  ],
  "aria": [
    { "selector": ".at-color-picker__preset", "requires": ["aria-label"], "message": "color-picker: a preset is a disc only; name it with its code and colour (aria-label=\"#5B3CC4 · Tím AdTRUE\")." }
  ],
  "parents": [],
  "mistakes": [
    { "bad": "<input class=\"at-input\" name=\"brand_color\" placeholder=\"#5B3CC4\">", "good": "<div class=\"at-color-picker\" data-at-color-picker><input class=\"at-color-picker__native\" type=\"color\" id=\"brand\" name=\"brand_color\" value=\"#5b3cc4\">…</div>", "why": "A text field alone accepts any string and shows no colour; the colour input always sends a valid code." },
    { "bad": "<div class=\"at-color-picker\"><input class=\"at-color-picker__native\" type=\"color\" readonly></div>", "good": "<div class=\"at-color-picker\" data-at-color-picker>…<input class=\"at-input at-color-picker__input\" … readonly>…</div>", "why": "Browsers ignore readonly on a colour input: the dialog still opens. Mark the hex field readonly; @adtrue/js keeps the dialog shut." }
  ],
  "examples": [
    { "id": "basic", "title": { "vi": "Cơ bản", "en": "Basic" }, "file": "basic.html", "interactive": true },
    { "id": "states", "title": { "vi": "Trạng thái", "en": "States" }, "file": "states.html" },
    { "id": "longtext", "title": { "vi": "Chữ dài", "en": "Long text" }, "file": "longtext.html", "longText": true }
  ]
});
