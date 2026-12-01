import { generated, type Behavior } from "../core";
import { nextId } from "../listbox";

/**
 * Spoiler over <details>: without JS the content hides behind "Xem thêm"; with JS the first max-height pixels show,
 * and a button expands / collapses the rest (aria-expanded).
 */
export const spoiler: Behavior = {
  name: "spoiler",
  selector: "[data-at-spoiler]",
  attach(el) {
    const details = el as HTMLDetailsElement;
    const child = (cls: string) => [...el.children].find((c): c is HTMLElement => c.classList.contains(cls));
    const summary = child("at-spoiler__control");
    const content = child("at-spoiler__content");
    if (!summary || !content) return;
    const vi = (el.closest("[lang]")?.getAttribute("lang") ?? "vi").startsWith("vi");
    const max = Number(el.getAttribute("data-max-height")) || 120;
    const showLabel = summary.textContent?.trim() || (vi ? "Xem thêm" : "Show more");
    const hideLabel = el.getAttribute("data-hide-label") || (vi ? "Thu gọn" : "Hide");
    const wasOpen = details.open;
    if (!content.id) content.id = nextId("at-spoiler");
    const button = generated(document.createElement("button"));
    button.type = "button";
    button.className = "at-spoiler__toggle";
    button.setAttribute("aria-controls", content.id);
    let expanded = false;
    const render = () => {
      button.setAttribute("aria-expanded", String(expanded));
      button.textContent = expanded ? hideLabel : showLabel;
      el.toggleAttribute("data-expanded", expanded);
    };
    // Short content needs no button.
    const measure = () => {
      button.hidden = !expanded && content.scrollHeight <= max;
    };
    const onClick = () => {
      expanded = !expanded;
      render();
    };
    details.open = true;
    el.style.setProperty("--at-spoiler-max", `${max}px`);
    el.setAttribute("data-state", "ready");
    content.after(button);
    render();
    measure();
    button.addEventListener("click", onClick);
    window.addEventListener("resize", measure);
    return () => {
      button.removeEventListener("click", onClick);
      window.removeEventListener("resize", measure);
      button.remove();
      details.open = wasOpen;
      el.style.removeProperty("--at-spoiler-max");
      el.removeAttribute("data-state");
      el.removeAttribute("data-expanded");
    };
  },
};
