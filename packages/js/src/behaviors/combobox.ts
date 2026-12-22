import { controllers, emit, generated, setInputValue, type Behavior } from "../core";
import { listbox, type ListItem } from "../listbox";
import { fold } from "../text";
import { isVi } from "../lang";

/** Options rendered at once: past this a last row asks for more letters (lists of thousands stay fast). */
const LIMIT = 100;

/** Combobox: replaces the native <datalist> with a filtered, keyboard-driven listbox. */
export const combobox: Behavior = {
  name: "combobox",
  selector: "[data-at-combobox]",
  attach(el) {
    const native = el.querySelector<HTMLSelectElement>("select.at-combobox__native");
    if (native) return attachSelect(el, native);
    const input = el.querySelector<HTMLInputElement>(".at-combobox__input");
    // Native path: <input list> + <datalist>. Adopt path (React): a <datalist> without the list attribute.
    const datalist = input?.list ?? el.querySelector("datalist");
    if (!input || !datalist) return;
    // Read options at query time so a framework can update the <datalist> after attach.
    const values = () => [...datalist.options].map((o) => o.value);
    const listAttr = input.getAttribute("list");
    input.removeAttribute("list");
    const lb = listbox({
      root: "at-combobox",
      input,
      container: el,
      highlight: true,
      items: (q) => values().filter((v) => fold(v).includes(fold(q.trim()))),
      isSelected: (v) => v === input.value,
      onPick: (v) => {
        setInputValue(input, v);
        // "change" (not "input", which would reopen the list); React's onChange also listens to it.
        input.dispatchEvent(new Event("change", { bubbles: true }));
      },
    });
    const onFocus = () => lb.open(input.value);
    // One path for picks and free text (datalist semantics): every committed change is reported.
    const onChange = () => emit(el, "at:change", { value: input.value });
    input.addEventListener("click", onFocus);
    input.addEventListener("change", onChange);
    controllers.set(el, { setValue: (v) => (input.value = String(v ?? "")) });
    return () => {
      controllers.delete(el);
      lb.destroy();
      input.removeEventListener("click", onFocus);
      input.removeEventListener("change", onChange);
      if (listAttr) {
        input.setAttribute("list", listAttr);
        ["role", "aria-autocomplete", "aria-controls", "aria-expanded"].forEach((a) => input.removeAttribute(a));
      }
    };
  },
};

/**
 * Single value from a <select class="at-combobox__native">: the select stays in the form (hidden) and
 * submits the option's value; a text input searches option text and optgroup labels (diacritics folded).
 * Text that is not an option goes back to the selected option on blur.
 */
function attachSelect(el: HTMLElement, native: HTMLSelectElement) {
  const label = native.getAttribute("aria-label");
  const adopted = el.querySelector<HTMLInputElement>(":scope > .at-combobox__input");
  const input = adopted ?? generated(document.createElement("input"));
  if (!adopted) {
    input.className = "at-input at-combobox__input";
    input.type = "text";
    input.autocomplete = "off";
    if (native.disabled) input.disabled = true;
    if (native.getAttribute("aria-readonly") === "true") input.readOnly = true;
    const placeholder = [...native.options].find((o) => o.value === "")?.text;
    if (placeholder) input.placeholder = placeholder;
    native.after(input);
  }
  // The label's for= now names the text input: the id moves there, the select keeps it with "-native".
  const ownId = native.id;
  if (ownId && !adopted) {
    native.id = `${ownId}-native`;
    input.id = ownId;
  } else if (!ownId && label && !input.hasAttribute("aria-label")) input.setAttribute("aria-label", label);
  native.hidden = true;
  // A hidden control cannot show the browser's "please fill in" message: required (and the field's
  // error / hint links) move to the visible input, which is empty exactly when nothing is chosen.
  const wasRequired = native.required;
  if (wasRequired) {
    native.required = false;
    input.required = true;
  }
  const mirrored = (["aria-describedby", "aria-invalid"] as const).filter((a) => native.hasAttribute(a) && !input.hasAttribute(a));
  for (const a of mirrored) input.setAttribute(a, native.getAttribute(a)!);
  const vi = isVi(document.documentElement.lang);
  const moreLabel = el.getAttribute("data-at-more-label") || (vi ? "Gõ thêm để thu hẹp ({n} kết quả nữa)" : "Type more to narrow down ({n} more)");

  const items = (): ListItem[] =>
    [...native.options]
      .filter((o) => o.value !== "" && !o.disabled)
      .map((o) => ({ value: o.value, label: o.text, group: o.parentElement instanceof HTMLOptGroupElement ? o.parentElement.label : undefined }));
  const selectedText = () => (native.value === "" ? "" : (native.selectedOptions[0]?.text ?? ""));
  const sync = () => (input.value = selectedText());
  sync();

  const choose = (value: string) => {
    const changed = native.value !== value;
    native.value = value;
    sync();
    if (!changed) return;
    native.dispatchEvent(new Event("change", { bubbles: true }));
    emit(el, "at:change", { value });
  };
  const lb = listbox({
    root: "at-combobox",
    input,
    container: el,
    highlight: true,
    limit: LIMIT,
    moreLabel,
    // An unchanged input (it shows the selected option) lists everything.
    items: (q) => {
      const query = fold(q.trim());
      if (!query || q === selectedText()) return items();
      return items().filter((it) => fold(`${it.group ?? ""} ${it.label}`).includes(query));
    },
    isSelected: (v) => v === native.value,
    onPick: choose,
  });
  const onClick = () => lb.open(input.value);
  const onBlur = () => {
    const text = fold(input.value.trim());
    if (text === "" && [...native.options].some((o) => o.value === "")) return choose("");
    // Text that names exactly one option (any case, with or without diacritics) picks it; anything else reverts.
    const named = text ? items().filter((it) => fold(it.label) === text) : [];
    if (named.length === 1) choose(named[0].value);
    else sync();
  };
  const onNativeChange = () => sync();
  input.addEventListener("click", onClick);
  input.addEventListener("blur", onBlur);
  native.addEventListener("change", onNativeChange);
  controllers.set(el, { setValue: (v) => ((native.value = String(v ?? "")), sync()) });
  return () => {
    controllers.delete(el);
    lb.destroy();
    input.removeEventListener("click", onClick);
    input.removeEventListener("blur", onBlur);
    native.removeEventListener("change", onNativeChange);
    native.hidden = false;
    if (wasRequired) {
      native.required = true;
      input.required = false;
    }
    for (const a of mirrored) input.removeAttribute(a);
    if (!adopted) {
      input.remove();
      if (ownId) native.id = ownId;
    }
  };
}
