import { generated, type Behavior } from "../core";
import { spriteUrl } from "../overlay";

const icon = (n: string) => `<svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="${spriteUrl()}#at-icon-${n}"/></svg>`;

/** Password input: a show / hide toggle (aria-pressed, fixed name). */
export const passwordInput: Behavior = {
  name: "password-input",
  selector: "[data-at-password-input]",
  attach(el) {
    const input = el.querySelector<HTMLInputElement>(".at-password-input__control");
    if (!input) return;
    const vi = (el.closest("[lang]")?.getAttribute("lang") ?? "vi").startsWith("vi");
    // Adopt a toggle rendered by a framework (React) or create one.
    const existing = el.querySelector<HTMLButtonElement>(".at-password-input__toggle");
    const toggle = existing ?? generated(document.createElement("button"));
    toggle.type = "button";
    toggle.className = "at-password-input__toggle";
    toggle.setAttribute("aria-label", vi ? "Hiện mật khẩu" : "Show password");
    toggle.hidden = false;
    toggle.disabled = input.disabled;
    const render = () => {
      const shown = input.type === "text";
      toggle.setAttribute("aria-pressed", String(shown));
      toggle.innerHTML = icon(shown ? "eye-off" : "eye");
    };
    const onClick = () => {
      input.type = input.type === "password" ? "text" : "password";
      render();
    };
    if (!existing) el.append(toggle);
    el.setAttribute("data-state", "ready");
    render();
    toggle.addEventListener("click", onClick);
    return () => {
      toggle.removeEventListener("click", onClick);
      input.type = "password";
      if (existing) existing.hidden = true;
      else toggle.remove();
      el.removeAttribute("data-state");
    };
  },
};
