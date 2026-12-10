// Docs only: a color scheme toggle shown in an example must preview a theme on that example, never change
// the docs site's own theme or store the visitor's choice (spec 2026-12-10-color-scheme-toggle, review item 1).

export type Theme = "light" | "dark";

/** Shows `value` as the chosen item on every toggle inside `root`. */
export function markSchemes(root: ParentNode, value: string): void {
  root.querySelectorAll<HTMLElement>("[data-at-scheme]").forEach((t) => {
    t.setAttribute("data-scheme", value);
    t.querySelectorAll("[data-at-scheme-value]").forEach((i) => i.setAttribute("aria-checked", String(i.getAttribute("data-at-scheme-value") === value)));
  });
}

/** Clicks on toggle items inside `root` call `apply` with the theme to preview instead of reaching @adtrue/js. */
export function previewSchemes(root: Document | HTMLElement, apply: (theme: Theme) => void): void {
  root.addEventListener(
    "click",
    (e) => {
      const item = (e.target as Element).closest?.<HTMLElement>("[data-at-scheme-value]");
      if (!item) return;
      e.stopPropagation();
      const value = item.getAttribute("data-at-scheme-value")!;
      const view = item.ownerDocument.defaultView ?? window;
      apply(value === "system" ? (view.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : (value as Theme));
      markSchemes(root, value);
      const toggle = item.closest<HTMLDetailsElement>("details");
      if (toggle) {
        toggle.open = false;
        toggle.querySelector<HTMLElement>("summary")?.focus();
      }
    },
    true,
  );
}
