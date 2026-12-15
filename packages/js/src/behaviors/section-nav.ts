import type { Behavior } from "../core";

/** Distance from the top of the view (sticky topbar + a little air) where a section counts as current. */
const LINE = 96;

/**
 * Section nav: aria-current="true" on the link of the section at the top of the view. At the bottom of the page
 * the last section wins (a short last section never reaches the top); a click holds its link while the page scrolls.
 */
export const sectionNav: Behavior = {
  name: "section-nav",
  selector: "[data-at-section-nav]",
  attach(el) {
    const pairs = [...el.querySelectorAll<HTMLAnchorElement>('.at-section-nav__link[href^="#"]')]
      .map((link) => ({ link, target: document.getElementById(decodeURIComponent(link.hash.slice(1))) }))
      .filter((p): p is { link: HTMLAnchorElement; target: HTMLElement } => !!p.target);
    if (!pairs.length) return;
    const initial = pairs.map((p) => p.link.getAttribute("aria-current"));
    let holdUntil = 0;
    let frame = 0;
    const mark = (link: HTMLAnchorElement) => {
      for (const p of pairs) {
        if (p.link === link) p.link.setAttribute("aria-current", "true");
        else p.link.removeAttribute("aria-current");
      }
    };
    const update = () => {
      frame = 0;
      if (performance.now() < holdUntil) return;
      const doc = document.scrollingElement ?? document.documentElement;
      const atBottom = doc.scrollHeight > doc.clientHeight && doc.scrollTop + doc.clientHeight >= doc.scrollHeight - 2;
      let current = pairs[0];
      for (const p of pairs) if (p.target.getBoundingClientRect().top <= LINE) current = p;
      mark(atBottom ? pairs[pairs.length - 1].link : current.link);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onClick = (e: Event) => {
      const link = (e.target as Element).closest<HTMLAnchorElement>(".at-section-nav__link");
      if (!link || !pairs.some((p) => p.link === link)) return;
      mark(link);
      holdUntil = performance.now() + 600;
    };
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    el.addEventListener("click", onClick);
    update();
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("scroll", onScroll, { capture: true });
      el.removeEventListener("click", onClick);
      pairs.forEach((p, i) => (initial[i] == null ? p.link.removeAttribute("aria-current") : p.link.setAttribute("aria-current", initial[i]!)));
    };
  },
};
