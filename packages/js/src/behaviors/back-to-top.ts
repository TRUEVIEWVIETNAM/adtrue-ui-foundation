import { generated, type Behavior } from "../core";

/**
 * Back to top (spec 2026-12-18-components-3d-design.md §6): shows past two screens of scrolling, jumps to the target and focuses it.
 * Visibility comes from an IntersectionObserver on a 1px mark at the very top of the page with a root margin of two
 * screens above the viewport: once the mark leaves that taller box, the page has scrolled past 2 × innerHeight.
 * The mark sits at the top, so it never makes a short page longer, and no scroll listener runs.
 */
export const backToTop: Behavior = {
  name: "backToTop",
  selector: "[data-at-back-to-top]",
  attach(el) {
    const wasHidden = el.hidden;
    el.hidden = false;
    const mark = generated(document.createElement("span"));
    mark.setAttribute("aria-hidden", "true");
    mark.style.cssText = "position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none;visibility:hidden";
    document.body.prepend(mark);
    const show = (on: boolean) => (on ? el.setAttribute("data-state", "visible") : el.removeAttribute("data-state"));
    const io = typeof IntersectionObserver === "function" ? new IntersectionObserver(([e]) => show(!e.isIntersecting), { rootMargin: "200% 0px 0px 0px" }) : undefined;
    io?.observe(mark);
    const onClick = (e: Event) => {
      const id = decodeURIComponent((el.getAttribute("href") ?? "#top").slice(1)) || "top";
      const target = document.getElementById(id);
      e.preventDefault();
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
      if (!target) return;
      target.focus({ preventScroll: true });
      // A heading without tabindex cannot take focus: lend it tabindex=-1 until focus leaves it.
      if (document.activeElement !== target) {
        target.tabIndex = -1;
        target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
        target.focus({ preventScroll: true });
      }
    };
    el.addEventListener("click", onClick);
    return () => {
      io?.disconnect();
      mark.remove();
      el.removeEventListener("click", onClick);
      el.removeAttribute("data-state");
      el.hidden = wasHidden;
    };
  },
};
