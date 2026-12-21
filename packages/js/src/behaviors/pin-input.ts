import { emit, generated, isLocked, setInputValue, type Behavior } from "../core";

/** Pin input: one cell per character over a single field that keeps the joined value for the form. */
export const pinInput: Behavior = {
  name: "pin-input",
  selector: "[data-at-pin-input]",
  attach(el) {
    const single = el.querySelector<HTMLInputElement>(".at-pin-input__single");
    if (!single) return;
    const length = Number(el.getAttribute("data-length") || single.maxLength) || 6;
    const vi = (el.closest("[lang]")?.getAttribute("lang") ?? "vi").startsWith("vi");
    const label = single.id ? el.ownerDocument.querySelector<HTMLLabelElement>(`label[for="${CSS.escape(single.id)}"]`) : null;
    const name = single.getAttribute("aria-label") ?? label?.textContent?.trim() ?? (vi ? "Mã" : "Code");
    const required = single.required;
    const shared = ["aria-describedby", "aria-invalid"].map((a) => [a, single.getAttribute(a)] as const).filter(([, v]) => v !== null);
    const only = (s: string) => s.replace(/\D/g, "");
    const cells = Array.from({ length }, (_, i) => {
      const c = generated(document.createElement("input"));
      // Cells take the single field's size modifier (at-input--lg …).
      c.className = ["at-input", ...[...single.classList].filter((x) => x.startsWith("at-input--")), "at-pin-input__cell"].join(" ");
      c.inputMode = "numeric";
      c.maxLength = length;
      c.autocomplete = i === 0 ? "one-time-code" : "off";
      c.disabled = single.disabled;
      c.readOnly = single.readOnly;
      c.setAttribute("aria-label", vi ? `${name}, ô ${i + 1} / ${length}` : `${name}, digit ${i + 1} of ${length}`);
      // The single field is hidden: the hint, the error and "required" move to the cells people type in.
      for (const [a, v] of shared) c.setAttribute(a, v!);
      if (i === 0) c.required = required;
      return c;
    });
    const commit = () => {
      const value = cells.map((c) => c.value).join("");
      if (value === single.value) return;
      setInputValue(single, value);
      single.dispatchEvent(new Event("change", { bubbles: true }));
      emit(el, "at:change", { value });
    };
    // Spread characters from cell `from` onward; returns the index after the last filled cell.
    const fill = (from: number, text: string) => {
      const chars = only(text).slice(0, length - from).split("");
      chars.forEach((ch, k) => (cells[from + k].value = ch));
      return from + chars.length;
    };
    const focus = (i: number) => cells[Math.max(0, Math.min(length - 1, i))].focus();
    const onInput = (e: Event) => {
      const i = cells.indexOf(e.target as HTMLInputElement);
      const raw = cells[i].value;
      cells[i].value = "";
      const end = fill(i, raw);
      commit();
      if (end > i) focus(end);
    };
    const onKey = (e: KeyboardEvent) => {
      const i = cells.indexOf(e.target as HTMLInputElement);
      if (e.key === "Backspace" && isLocked(single)) return;
      if (e.key === "Backspace" && cells[i].value === "" && i > 0) {
        cells[i - 1].value = "";
        focus(i - 1);
        commit();
      } else if (e.key === "ArrowLeft") focus(i - 1);
      else if (e.key === "ArrowRight") focus(i + 1);
      else return;
      e.preventDefault();
    };
    const onPaste = (e: Event) => {
      if (isLocked(single)) return;
      const text = (e as ClipboardEvent).clipboardData?.getData("text") ?? "";
      if (!only(text)) return;
      e.preventDefault();
      const i = cells.indexOf(e.target as HTMLInputElement);
      focus(fill(i, text));
      commit();
    };
    const onFocus = (e: Event) => (e.target as HTMLInputElement).select();
    fill(0, single.value);
    single.hidden = true;
    single.required = false;
    // The cells form one labelled group; the label's own click targets the hidden field, so focus the first cell instead.
    const hadRole = el.hasAttribute("role");
    if (!hadRole) {
      el.setAttribute("role", "group");
      if (label) {
        if (!label.id) label.id = `${single.id}-label`;
        el.setAttribute("aria-labelledby", label.id);
      } else el.setAttribute("aria-label", name);
    }
    const onLabel = (e: Event) => {
      e.preventDefault();
      cells[0].focus();
    };
    label?.addEventListener("click", onLabel);
    single.after(...cells);
    for (const c of cells) {
      c.addEventListener("input", onInput);
      c.addEventListener("keydown", onKey);
      c.addEventListener("paste", onPaste);
      c.addEventListener("focus", onFocus);
    }
    el.setAttribute("data-state", "ready");
    return () => {
      cells.forEach((c) => c.remove());
      single.hidden = false;
      single.required = required;
      label?.removeEventListener("click", onLabel);
      if (!hadRole) ["role", "aria-labelledby", "aria-label"].forEach((a) => el.removeAttribute(a));
      el.removeAttribute("data-state");
    };
  },
};
