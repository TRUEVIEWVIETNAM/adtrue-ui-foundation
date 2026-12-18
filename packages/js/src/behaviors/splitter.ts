import { controllers, emit, type Behavior } from "../core";
import { drag, stepKeys } from "../resize";
import { storageGet, storageSet } from "../storage";

const STEP = 5;

/**
 * Splitter (spec 2026-12-17-components-3c-design.md §1, APG window splitter). The first pane's size is a percentage
 * of the root (--at-splitter-size); each pane keeps --at-splitter-min. The handle is a focusable separator.
 */
export const splitter: Behavior = {
  name: "splitter",
  selector: "[data-at-splitter]",
  attach(el) {
    const handle = el.querySelector<HTMLElement>(":scope > .at-splitter__handle");
    const first = el.querySelector<HTMLElement>(":scope > .at-splitter__pane");
    if (!handle || !first) return;
    const vertical = el.classList.contains("at-splitter--vertical");
    const axis = vertical ? "y" : "x";
    const wasHidden = handle.hidden;
    handle.hidden = false;
    handle.setAttribute("role", "separator");
    handle.setAttribute("aria-orientation", vertical ? "horizontal" : "vertical");
    if (!handle.hasAttribute("tabindex")) handle.tabIndex = 0;
    const startOf = () => {
      const v = parseFloat(getComputedStyle(el).getPropertyValue("--at-splitter-start"));
      return Number.isFinite(v) ? v : 50;
    };
    const start = startOf();
    const key = el.getAttribute("data-at-persist");
    const storeKey = key ? `at-splitter:${key}` : null;
    const disabled = () => handle.getAttribute("aria-disabled") === "true";

    /** Root length along the axis, the handle's own length, and each pane's minimum, in px. */
    const sizes = () => {
      const r = el.getBoundingClientRect();
      const total = vertical ? r.height : r.width;
      const h = handle.getBoundingClientRect();
      const grip = vertical ? h.height : h.width;
      const min = parseFloat(getComputedStyle(first)[vertical ? "minHeight" : "minWidth"]) || 0;
      return { total, grip, min };
    };
    const bounds = () => {
      const { total, grip, min } = sizes();
      if (total <= 0) return { lo: 0, hi: 100 };
      const lo = (min / total) * 100;
      const hi = ((total - grip - min) / total) * 100;
      return hi < lo ? { lo, hi: lo } : { lo, hi };
    };
    let size = start;
    let restore: number | null = null;
    const show = () => {
      const { lo, hi } = bounds();
      el.style.setProperty("--at-splitter-size", `${size}%`);
      handle.setAttribute("aria-valuenow", String(Math.round(size)));
      handle.setAttribute("aria-valuemin", String(Math.round(lo)));
      handle.setAttribute("aria-valuemax", String(Math.round(hi)));
    };
    const set = (v: number) => {
      const { lo, hi } = bounds();
      size = Math.min(hi, Math.max(lo, v));
      show();
    };
    const commit = () => {
      if (storeKey) storageSet(storeKey, String(Math.round(size * 100) / 100));
      emit(el, "at:change", { value: Math.round(size) });
    };
    const uncollapse = () => {
      restore = null;
      if (el.getAttribute("data-state") === "collapsed") el.removeAttribute("data-state");
    };

    const saved = storeKey ? parseFloat(storageGet(storeKey) ?? "") : NaN;
    set(Number.isFinite(saved) ? saved : start);

    const onKey = (e: KeyboardEvent) => {
      if (disabled()) return;
      const step = stepKeys(e, axis);
      if (e.key === "Enter") {
        if (restore === null) {
          restore = size;
          set(0);
          el.setAttribute("data-state", "collapsed");
        } else {
          const back = restore;
          uncollapse();
          set(back);
        }
      } else if (step !== null) {
        uncollapse();
        if (step === "min") set(0);
        else if (step === "max") set(100);
        else set(size + step * STEP);
      } else return;
      e.preventDefault();
      commit();
    };
    let from = size;
    const stopDrag = drag(handle, {
      axis,
      start: () => (from = size),
      apply: (delta) => {
        if (disabled()) return;
        uncollapse();
        set(from + (delta / (sizes().total || 1)) * 100);
      },
      end: () => {
        if (!disabled() && size !== from) commit();
      },
    });
    const onDouble = () => {
      if (disabled()) return;
      uncollapse();
      set(start);
      commit();
    };
    handle.addEventListener("keydown", onKey);
    handle.addEventListener("dblclick", onDouble);
    // The frame shrinks or grows (window, sidebar): clamp so both panes keep their minimum.
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(() => set(size)) : null;
    ro?.observe(el);

    controllers.set(el, {
      setValue(v) {
        const n = Number(v);
        if (Number.isFinite(n)) {
          uncollapse();
          set(n);
        }
      },
    });
    return () => {
      controllers.delete(el);
      ro?.disconnect();
      stopDrag();
      handle.removeEventListener("keydown", onKey);
      handle.removeEventListener("dblclick", onDouble);
      el.style.removeProperty("--at-splitter-size");
      el.removeAttribute("data-state");
      for (const a of ["aria-valuenow", "aria-valuemin", "aria-valuemax"]) handle.removeAttribute(a);
      handle.hidden = wasHidden;
    };
  },
};
