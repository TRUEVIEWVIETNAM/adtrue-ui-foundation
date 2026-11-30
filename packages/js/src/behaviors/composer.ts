import { emit, setInputValue, type Behavior } from "../core";
import { listbox } from "../listbox";
import { fold } from "../text";

interface Command {
  label: string;
  value: string;
  hint?: string;
}
const MAX_LINES = 8;

/**
 * Message composer: auto-growing textarea, Enter sends (Shift+Enter new line, never during IME
 * composition), Stop while the assistant runs (data-state="running"), "/" command menu.
 */
export const composer: Behavior = {
  name: "composer",
  selector: "[data-at-composer]",
  attach(el) {
    const input = el.querySelector<HTMLTextAreaElement>(".at-composer__input");
    if (!input) return;
    const stop = el.querySelector<HTMLButtonElement>(".at-composer__stop");
    const data = el.querySelector<HTMLScriptElement>("script[data-at-composer-commands]");
    // Read on every query so a framework can update the commands after attach.
    const commands = (): Command[] => (data ? JSON.parse(data.textContent || "[]") : []);
    const running = () => el.getAttribute("data-state") === "running";

    const grow = () => {
      const cs = getComputedStyle(input);
      const line = parseFloat(cs.lineHeight) || 20;
      const extra = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
      input.style.height = "auto";
      const max = line * MAX_LINES + extra;
      input.style.height = `${Math.min(input.scrollHeight + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth), max)}px`;
      input.style.overflowY = input.scrollHeight + extra > max ? "auto" : "hidden";
    };
    const submit = () => {
      const value = input.value.trim();
      if (!value || running()) return;
      emit(el, "at:submit", { value });
      setInputValue(input, "");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      grow();
    };
    const lb = listbox({
      root: "at-composer",
      input,
      container: el,
      items: (q) => (q.startsWith("/") && !q.includes(" ") ? commands().filter((c) => fold(c.label).startsWith(fold(q))).map((c) => c.label) : []),
      onPick: (label) => {
        const cmd = commands().find((c) => c.label === label);
        setInputValue(input, cmd?.value ?? `${label} `);
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.focus();
      },
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.shiftKey || e.isComposing || e.keyCode === 229) return;
      // The open command menu handles Enter itself (listbox keydown runs first and prevents default).
      if (e.defaultPrevented || input.getAttribute("aria-expanded") === "true") return;
      e.preventDefault();
      submit();
    };
    const onSubmit = (e: Event) => {
      e.preventDefault();
      submit();
    };
    const onStop = () => emit(el, "at:stop", null);
    input.addEventListener("keydown", onKey);
    input.addEventListener("input", grow);
    el.addEventListener("submit", onSubmit);
    stop?.addEventListener("click", onStop);
    grow();
    return () => {
      lb.destroy();
      input.removeEventListener("keydown", onKey);
      input.removeEventListener("input", grow);
      el.removeEventListener("submit", onSubmit);
      stop?.removeEventListener("click", onStop);
      input.style.removeProperty("height");
      input.style.removeProperty("overflow-y");
    };
  },
};
