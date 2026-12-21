import debt from "./state-debt.json" with { type: "json" };
import type { Bilingual, ComponentGroup, ComponentMeta, ComponentState, StateId } from "./types";

/** Spec 2026-12-16-state-framework-design.md: the one source for state names, markup and the required matrix. */

export type StateKind = "control" | "validation" | "data";

export interface StateSpec {
  id: Exclude<StateId, "custom">;
  kind: StateKind;
  /** Valid values of ComponentState.attr. */
  attrs: string[];
  /** Required attribute values, if any. */
  values?: string[];
  /** Evidence in the component's CSS; absent = not checked (data states are built from other components). */
  css?: RegExp;
  meaning: Bilingual;
  visual: Bilingual;
}

export const STATE_SPECS: StateSpec[] = [
  {
    id: "disabled", kind: "control", attrs: ["disabled", "aria-disabled"], css: /:disabled|\[disabled\]|\[aria-disabled/,
    meaning: { vi: "Không tương tác được, không gửi theo form", en: "Cannot be used and is not submitted with the form" },
    visual: { vi: "Mờ như at-input:disabled, con trỏ not-allowed, không có hover. Lý do không hiển nhiên thì đặt tooltip trên phần tử bọc ngoài.", en: "Dimmed like at-input:disabled, not-allowed cursor, no hover. When the reason is not obvious, put a tooltip on a wrapper." },
  },
  {
    id: "readonly", kind: "control", attrs: ["readonly", "aria-readonly"], css: /:read-only|\[readonly\]|\[aria-readonly/,
    meaning: { vi: "Xem và chép được, không sửa được; vẫn gửi theo form", en: "Can be read and copied, not edited; still submitted with the form" },
    visual: { vi: "Chữ giữ màu thân (4.5:1), nền --at-color-bg-readonly, viền trong suốt, ẩn phần tương tác (mũi tên, nút xoá, nút tăng giảm, icon lịch), vẫn nhận focus. Phải khác disabled và khác ô thường.", en: "Body text colour (4.5:1), --at-color-bg-readonly background, transparent border, interactive parts hidden (chevron, clear, steppers, calendar icon), still focusable. Must look different from disabled and from a normal field." },
  },
  {
    id: "loading", kind: "control", attrs: ["aria-busy"], css: /\[aria-busy/,
    meaning: { vi: "Đang chờ kết quả của chính control đó", en: "Waiting for the result of this control" },
    visual: { vi: "Giữ nguyên kích thước; spinner 16px thay icon cuối (ô nhập) hoặc icon đầu (nút); không bấm lại được.", en: "Same size; a 16px spinner replaces the trailing icon (fields) or the leading icon (buttons); cannot be pressed again." },
  },
  {
    id: "selected", kind: "control", attrs: ["checked", "aria-selected", "aria-pressed", "aria-current", "aria-checked"], css: /:checked|\[aria-selected|\[aria-pressed|\[aria-current|\[aria-checked/,
    meaning: { vi: "Mục đang chọn hoặc đang đứng", en: "The chosen or current item" },
    visual: { vi: "Màu đậm cho mục đang chọn, theo quy định màu sẵn có.", en: "Strong colour for the selected item, as the colour rules say." },
  },
  {
    id: "indeterminate", kind: "control", attrs: ["indeterminate", "aria-checked"], css: /:indeterminate|\[aria-checked="mixed"\]/,
    meaning: { vi: "Chọn một phần", en: "Partly selected" },
    visual: { vi: "Gạch ngang thay dấu tích.", en: "A dash instead of the check mark." },
  },
  {
    id: "expanded", kind: "control", attrs: ["aria-expanded", "open"], css: /\[open\]|\[aria-expanded/,
    meaning: { vi: "Đang mở", en: "Open" },
    visual: { vi: "Mũi tên xoay, nội dung hiện ra.", en: "The chevron turns and the content shows." },
  },
  {
    id: "invalid", kind: "validation", attrs: ["aria-invalid"], css: /\[aria-invalid/,
    meaning: { vi: "Giá trị sai, chặn gửi; aria-describedby trỏ tới thông báo", en: "Wrong value, blocks submit; aria-describedby points at the message" },
    visual: { vi: "Viền và chữ thông báo màu --at-color-danger; thông báo luôn có chữ.", en: "--at-color-danger border and message; the message is always text." },
  },
  {
    id: "warning", kind: "validation", attrs: ["data-validation"], values: ["warning"], css: /\[data-validation="warning"\]/,
    meaning: { vi: "Hợp lệ nhưng nên xem lại; không chặn gửi", en: "Valid but worth a second look; does not block submit" },
    visual: { vi: "Viền và chữ thông báo màu --at-color-warning; thông báo luôn có chữ.", en: "--at-color-warning border and message; the message is always text." },
  },
  {
    id: "success", kind: "validation", attrs: ["data-validation"], values: ["success"], css: /\[data-validation="success"\]/,
    meaning: { vi: "Đã kiểm tra và hợp lệ", en: "Checked and valid" },
    visual: { vi: "Viền và chữ thông báo màu --at-color-success.", en: "--at-color-success border and message." },
  },
  {
    id: "empty", kind: "data", attrs: ["at-empty"],
    meaning: { vi: "Không có dữ liệu, hoặc lọc ra không còn gì", en: "No data, or the filter left nothing" },
    visual: { vi: "Theo trang Empty states: nói vì sao rỗng và việc tiếp theo.", en: "As in Empty states: say why it is empty and what to do next." },
  },
  {
    id: "skeleton", kind: "data", attrs: ["at-skeleton"],
    meaning: { vi: "Tải lần đầu", en: "First load" },
    visual: { vi: "aria-busy=\"true\" trên vùng dữ liệu, at-skeleton thay chỗ nội dung (trang Loading).", en: "aria-busy=\"true\" on the data region, at-skeleton in place of the content (Loading)." },
  },
  {
    id: "error", kind: "data", attrs: ["at-alert", "at-empty"],
    meaning: { vi: "Tải lỗi", en: "Loading failed" },
    visual: { vi: "at-alert màu danger, hoặc at-empty có nút Thử lại, đặt trong vùng dữ liệu.", en: "A danger at-alert, or at-empty with a Retry button, inside the data region." },
  },
  {
    id: "overflow", kind: "data", attrs: ["data-at-longtext"],
    meaning: { vi: "Chữ dài, nhiều dòng, số lớn", en: "Long text, many lines, large numbers" },
    visual: { vi: "Ví dụ longtext: không vỡ bố cục, cắt hoặc xuống dòng có chủ đích.", en: "The longtext example: no broken layout, deliberate truncation or wrapping." },
  },
];

export const GROUP_REQUIRED: Record<ComponentGroup, StateId[]> = {
  action: ["disabled", "loading"],
  input: ["disabled", "readonly", "invalid"],
  data: ["overflow"],
  navigation: ["selected", "disabled"],
  feedback: ["overflow"],
  overlay: ["overflow"],
  layout: [],
  agent: [],
};

export const GROUP_RECOMMENDED: Record<ComponentGroup, StateId[]> = {
  action: ["selected"],
  input: ["warning", "success", "loading"],
  data: ["selected"],
  navigation: ["overflow"],
  feedback: [],
  overlay: ["loading"],
  layout: ["overflow"],
  agent: [],
};

/** Modifier names that draw a state with a class (spec: states are attributes). */
export const BANNED_STATE_MODIFIERS: readonly string[] = ["disabled", "readonly", "loading", "error", "invalid", "active", "selected"];

export function stateSpec(id: StateId): StateSpec | undefined {
  return STATE_SPECS.find((s) => s.id === id);
}

const order = (ids: Iterable<StateId>): StateId[] => {
  const set = new Set(ids);
  return [...STATE_SPECS.map((s) => s.id as StateId), "custom" as StateId].filter((id) => set.has(id));
};

/** Group defaults ∪ requiredStates − exemptions. */
export function requiredStates(c: ComponentMeta): StateId[] {
  const exempt = new Set((c.stateExemptions ?? []).map((e) => e.id));
  const groupAndOwn = [...GROUP_REQUIRED[c.group], ...(c.requiredStates ?? [])];
  const result: StateId[] = [];
  for (const id of groupAndOwn) if (!exempt.has(id) && !result.includes(id)) result.push(id);
  return result;
}

/** Canonical states the component declares (custom left out). */
export function declaredStates(c: ComponentMeta): StateId[] {
  return order(c.states.map((s) => s.id).filter((id) => id !== "custom"));
}

/** Required states not declared. Overflow counts as declared when a longText example exists. */
export function missingStates(c: ComponentMeta): StateId[] {
  const have = new Set(declaredStates(c));
  if (c.examples.some((e) => e.longText)) have.add("overflow");
  return order(requiredStates(c).filter((id) => !have.has(id)));
}

/** True when a declared state uses the markup its canonical id allows (custom always passes). */
export function stateMarkupOk(st: ComponentState): boolean {
  if (st.id === "custom") return true;
  const spec = stateSpec(st.id);
  if (!spec) return false;
  const attrOk = spec.attrs.includes(st.attr);
  const valuesOk = !spec.values || (st.values ?? []).every((v) => spec.values!.includes(v));
  return attrOk && valuesOk;
}

/**
 * Known gaps (spec: "danh sách nợ"). "<component>": StateId[] for missing states, plus "--<modifier>" for banned
 * modifiers still shipped. Generated once by scripts/state-debt.ts; afterwards only ever remove entries.
 */
export const STATE_DEBT: Record<string, string[]> = debt;

/** States whose styling comes from base.css or the native control, not the component's own CSS: English reason. */
export const STYLED_ELSEWHERE: Record<string, Partial<Record<StateId, string>>> = {
  breadcrumb: { selected: "The current page is drawn by the at-breadcrumb__current element." },
  "inline-edit": {
    disabled: "The pencil is an at-icon-btn; .at-icon-btn:disabled draws it.",
    invalid: "The input is an at-input; .at-input[aria-invalid=\"true\"] draws it.",
    loading: "The Save button is an at-icon-btn; .at-icon-btn[aria-busy=\"true\"] draws it.",
  },
  mentions: {
    disabled: "The input is an at-textarea; .at-textarea:disabled draws it.",
    readonly: "The input is an at-textarea; .at-textarea[readonly] draws it.",
    invalid: "The input is an at-textarea; .at-textarea[aria-invalid=\"true\"] draws it.",
  },
  popconfirm: { loading: "The confirm button is an at-btn; .at-btn[aria-busy=\"true\"] draws it." },
  "dropdown-menu": { expanded: "The native <details> shows and hides the menu content; the open menu needs no style of its own." },
  "pin-input": {
    readonly: "Each cell is an at-input; .at-input[readonly] styles it (the behavior copies readonly to the cells).",
    invalid: "Each cell is an at-input; the behavior copies aria-invalid to the cells and .at-input[aria-invalid=\"true\"] draws it.",
    disabled: "Each cell is an at-input; the behavior copies disabled to the cells and .at-input:disabled draws it.",
  },
  combobox: {
    readonly: "The field is an at-input; .at-input[readonly] styles it and there is no arrow to hide.",
    invalid: "The field is an at-input; .at-input[aria-invalid=\"true\"] draws the danger border.",
    disabled: "The field is an at-input; .at-input:disabled draws the disabled look.",
  },
  "time-picker": {
    readonly: "The field is an at-input; .at-input[readonly] styles it and there is no toggle to hide.",
    invalid: "The field is an at-input; .at-input[aria-invalid=\"true\"] draws the danger border.",
    disabled: "The field is an at-input; .at-input:disabled draws the disabled look.",
  },
  "date-picker": { invalid: "The field is an at-input; .at-input[aria-invalid=\"true\"] draws the danger border." },
  "date-range-picker": { invalid: "Both fields are at-input; .at-input[aria-invalid=\"true\"] draws the danger border." },
  "date-time-picker": { invalid: "The field is an at-input; .at-input[aria-invalid=\"true\"] draws the danger border." },
  "month-picker": { invalid: "The field is an at-input; .at-input[aria-invalid=\"true\"] draws the danger border." },
  "number-input": { invalid: "The field is an at-input; .at-input[aria-invalid=\"true\"] draws the danger border." },
  "password-input": { invalid: "The field is an at-input; .at-input[aria-invalid=\"true\"] draws the danger border." },
  "form-field": { invalid: "The control's own CSS draws the danger border; .at-field__error carries the reason." },
  topbar: { selected: "The current page is drawn by at-topbar__current." },
  stepper: { selected: "The current step is drawn from data-state=\"current\" (custom state); aria-current=\"step\" is for screen readers." },
};

/** State attributes that only @adtrue/js (or a DOM property) sets, so static examples cannot show them. */
export const SET_BY_SCRIPT: Record<string, string[]> = {
  checkbox: ["indeterminate"],
  "command-palette": ["aria-selected", "aria-disabled"],
  "dropdown-menu": ["aria-expanded"],
  table: ["aria-selected"],
  tabs: ["aria-selected"],
};

export function stateDebt(c: ComponentMeta): { missing: StateId[]; modifiers: string[] } {
  const entries = STATE_DEBT[c.name] ?? [];
  return {
    missing: entries.filter((e) => !e.startsWith("--")) as StateId[],
    modifiers: entries.filter((e) => e.startsWith("--")).map((e) => e.slice(2)),
  };
}
