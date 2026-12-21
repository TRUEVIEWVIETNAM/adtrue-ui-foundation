import { generated } from "./core";
import { fold } from "./text";

/**
 * Shared list filter for tree-select and transfer (spec 2026-12-17-components-3b-design.md §1, §3): hides items whose
 * text does not contain the query, ignoring case and Vietnamese diacritics. Returns how many items stay visible.
 */
export function filterItems(items: HTMLElement[], query: string, text: (el: HTMLElement) => string = (el) => el.textContent ?? ""): number {
  const q = fold(query.trim());
  let count = 0;
  for (const it of items) {
    const show = !q || fold(text(it)).includes(q);
    it.hidden = !show;
    if (show) count++;
  }
  return count;
}

/** A role=status line ("Không tìm thấy", with the component's own class) appended to the container; the returned function shows it when count is 0. */
export function emptyNote(container: HTMLElement, label: string, className = ""): (count: number) => void {
  const note = generated(document.createElement("p"));
  if (className) note.className = className;
  note.setAttribute("role", "status");
  note.textContent = label;
  note.hidden = true;
  container.append(note);
  return (count) => {
    note.hidden = count > 0;
  };
}
