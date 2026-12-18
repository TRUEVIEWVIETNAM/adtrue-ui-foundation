import { contrastRatio, formatRatio, normalizeHex } from "../color";
import { controllers, emit, generated, type Behavior } from "../core";
import { spriteUrl } from "../overlay";

let uid = 0;
const ERROR = "Mã màu gồm 6 chữ số hex, ví dụ #5B3CC4";

/**
 * Color picker (spec 2026-12-18-components-3e-design.md §1): keeps the native colour input (name, value) and the hex
 * field in step, presses the matching preset, and writes the optional contrast line.
 */
export const colorPicker: Behavior = {
  name: "colorPicker",
  selector: "[data-at-color-picker]",
  attach(el) {
    const native = el.querySelector<HTMLInputElement>(".at-color-picker__native");
    if (!native) return;
    const text = el.querySelector<HTMLInputElement>(".at-color-picker__input");
    const presets = [...el.querySelectorAll<HTMLButtonElement>(".at-color-picker__preset")];
    const contrast = el.querySelector<HTMLElement>(".at-color-picker__contrast");
    const against = normalizeHex(el.getAttribute("data-at-contrast-with") ?? "");
    // Read-only is readonly on the hex field (aria-readonly is not allowed on a plain div, and a colour input ignores readonly).
    const readonly = () => Boolean(text?.readOnly);
    const id = `at-color-picker-${++uid}`;

    // Typing error: a generated message under the controls, linked by aria-describedby.
    const error = generated(document.createElement("p"));
    error.className = "at-field__error";
    error.id = id;
    error.textContent = ERROR;
    error.hidden = true;
    el.append(error);
    const describedBy = text?.getAttribute("aria-describedby") ?? "";
    const setError = (on: boolean) => {
      if (!text) return;
      error.hidden = !on;
      if (on) {
        text.setAttribute("aria-invalid", "true");
        text.setAttribute("aria-describedby", `${describedBy} ${error.id}`.trim());
      } else {
        text.removeAttribute("aria-invalid");
        if (describedBy) text.setAttribute("aria-describedby", describedBy);
        else text.removeAttribute("aria-describedby");
      }
    };

    const presetValue = (b: HTMLButtonElement) => normalizeHex(b.style.getPropertyValue("--at-swatch")) ?? "";
    const icon = (n: string) => `<svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="${spriteUrl()}#at-icon-${n}"/></svg>`;

    /** Show `hex` everywhere except the colour input (which already holds it, or is set by the caller). */
    const paint = (hex: string, keepText = false) => {
      if (text && !keepText) text.value = hex.toUpperCase();
      for (const b of presets) b.setAttribute("aria-pressed", String(presetValue(b) === hex));
      if (contrast && against) {
        const r = contrastRatio(hex, against);
        const ok = r >= 4.5;
        contrast.setAttribute("data-validation", ok ? "success" : "warning");
        contrast.innerHTML = `${icon(ok ? "check" : "alert-triangle")}<span></span>`;
        contrast.querySelector("span")!.textContent = `Tương phản ${formatRatio(r)} với nền: ${ok ? "đạt" : "chữ nhỏ khó đọc"}`;
      }
    };
    let last = normalizeHex(native.value) ?? "#000000";
    const commit = (hex: string, keepText = false) => {
      native.value = hex;
      paint(hex, keepText);
      if (hex !== last) {
        last = hex;
        emit(el, "at:change", { value: hex });
      }
    };

    const onNative = () => {
      if (readonly()) {
        native.value = last;
        return;
      }
      setError(false);
      commit(normalizeHex(native.value) ?? last);
    };
    const onText = () => {
      if (!text || readonly()) return;
      const hex = normalizeHex(text.value);
      setError(!hex && text.value.trim() !== "");
      if (hex) commit(hex, true);
    };
    const onBlur = () => {
      setError(false);
      paint(last);
    };
    const onPreset = (e: Event) => {
      const b = (e.target as Element).closest<HTMLButtonElement>(".at-color-picker__preset");
      if (!b || b.disabled || readonly()) return;
      setError(false);
      commit(presetValue(b));
    };
    // A colour input ignores readonly: keep its dialog shut.
    const block = (e: Event) => {
      if (readonly()) e.preventDefault();
    };
    const blockKey = (e: KeyboardEvent) => {
      if (readonly() && (e.key === "Enter" || e.key === " ")) e.preventDefault();
    };
    const form = native.form;
    // reset() restores the colour input after the event: read it on the next frame.
    const onReset = () => requestAnimationFrame(() => {
      setError(false);
      last = normalizeHex(native.value) ?? last;
      paint(last);
    });

    const syncLock = () => {
      const ro = readonly();
      const off = native.disabled;
      if (text) text.disabled = off;
      for (const b of presets) b.disabled = off || ro || ownDisabled.has(b);
    };
    // data-at-js-only parts (hex field, presets, contrast line): usable once JS runs.
    const jsOnly = [...el.querySelectorAll<HTMLElement>(":scope > [data-at-js-only][hidden]")];
    for (const x of jsOnly) x.hidden = false;
    // Presets disabled in the markup stay disabled; the rest follow the field (put back on destroy).
    const ownDisabled = new Set(presets.filter((b) => b.disabled));
    syncLock();
    paint(last);

    native.addEventListener("input", onNative);
    native.addEventListener("change", onNative);
    native.addEventListener("click", block);
    native.addEventListener("keydown", blockKey);
    text?.addEventListener("input", onText);
    text?.addEventListener("blur", onBlur);
    el.addEventListener("click", onPreset);
    form?.addEventListener("reset", onReset);
    controllers.set(el, {
      setValue: (v) => {
        const hex = normalizeHex(String(v ?? ""));
        if (!hex) return;
        setError(false);
        native.value = hex;
        last = hex;
        paint(hex);
      },
    });
    return () => {
      controllers.delete(el);
      native.removeEventListener("input", onNative);
      native.removeEventListener("change", onNative);
      native.removeEventListener("click", block);
      native.removeEventListener("keydown", blockKey);
      text?.removeEventListener("input", onText);
      text?.removeEventListener("blur", onBlur);
      el.removeEventListener("click", onPreset);
      form?.removeEventListener("reset", onReset);
      for (const b of presets) b.disabled = ownDisabled.has(b);
      for (const x of jsOnly) x.hidden = true;
      error.remove();
      setError(false);
      if (contrast) {
        contrast.textContent = "";
        contrast.removeAttribute("data-validation");
      }
    };
  },
};
