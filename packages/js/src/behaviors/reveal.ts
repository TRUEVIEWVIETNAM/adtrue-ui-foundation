import { type Behavior } from "../core";
import { spriteUrl } from "../overlay";

const icon = (n: string) => `<svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="${spriteUrl()}#at-icon-${n}"/></svg>`;

/** Reveal button: shows / masks the input whose id is in data-at-reveal (aria-pressed, fixed name). */
export const reveal: Behavior = {
  name: "reveal",
  selector: "[data-at-reveal]",
  attach(btn) {
    const input = document.getElementById(btn.getAttribute("data-at-reveal") ?? "");
    if (!(input instanceof HTMLInputElement)) return;
    const b = btn as HTMLButtonElement;
    const vi = (btn.closest("[lang]")?.getAttribute("lang") ?? "vi").startsWith("vi");
    const hadLabel = btn.hasAttribute("aria-label");
    if (!hadLabel) btn.setAttribute("aria-label", vi ? "Hiện giá trị" : "Show value");
    const oldHtml = btn.innerHTML;
    const wasHidden = b.hidden;
    const wasDisabled = b.disabled;
    const oldType = input.type;
    b.hidden = false; // data-at-js-only: usable once JS runs
    b.disabled = input.disabled;
    const render = () => {
      const shown = input.type === "text";
      btn.setAttribute("aria-pressed", String(shown));
      btn.innerHTML = icon(shown ? "eye-off" : "eye");
    };
    const onClick = () => {
      input.type = input.type === "password" ? "text" : "password";
      render();
    };
    render();
    btn.addEventListener("click", onClick);
    return () => {
      btn.removeEventListener("click", onClick);
      input.type = oldType;
      btn.removeAttribute("aria-pressed");
      btn.innerHTML = oldHtml;
      b.hidden = wasHidden;
      b.disabled = wasDisabled;
      if (!hadLabel) btn.removeAttribute("aria-label");
    };
  },
};
