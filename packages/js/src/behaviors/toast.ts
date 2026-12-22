import { generated, type Behavior } from "../core";
import { spriteUrl } from "../overlay";
import { isVi } from "../lang";

export interface ToastOptions {
  message: string;
  status?: "success" | "warning" | "danger" | "info";
  action?: { label: string; href?: string; onClick?: () => void };
  /** Milliseconds before auto-dismiss; 0 keeps it until closed. Default 5000. */
  duration?: number;
}

const DEFAULT_DURATION = 5000;

/** Remove toasts this library created; hide framework-owned ones (React keeps its node). */
function dismiss(toastEl: HTMLElement): void {
  if (toastEl.hasAttribute("data-at-generated")) toastEl.remove();
  else toastEl.hidden = true;
}

function autoDismiss(toastEl: HTMLElement, duration: number): () => void {
  if (duration <= 0) return () => undefined;
  let remaining = duration;
  let started = Date.now();
  let timer = window.setTimeout(() => dismiss(toastEl), remaining);
  const pause = () => {
    window.clearTimeout(timer);
    remaining -= Date.now() - started;
  };
  const resume = () => {
    if (toastEl.matches(":hover") || toastEl.contains(document.activeElement)) return;
    started = Date.now();
    window.clearTimeout(timer);
    timer = window.setTimeout(() => dismiss(toastEl), Math.max(remaining, 0));
  };
  toastEl.addEventListener("mouseenter", pause);
  toastEl.addEventListener("focusin", pause);
  toastEl.addEventListener("mouseleave", resume);
  toastEl.addEventListener("focusout", resume);
  return () => {
    window.clearTimeout(timer);
    toastEl.removeEventListener("mouseenter", pause);
    toastEl.removeEventListener("focusin", pause);
    toastEl.removeEventListener("mouseleave", resume);
    toastEl.removeEventListener("focusout", resume);
  };
}

function toaster(): HTMLElement {
  let el = document.querySelector<HTMLElement>("[data-at-toaster]");
  if (!el) {
    el = generated(document.createElement("section"));
    el.className = "at-toaster";
    el.setAttribute("role", "region");
    el.setAttribute("aria-label", isVi(document.documentElement.lang) ? "Thông báo" : "Notifications");
    el.setAttribute("data-at-toaster", "");
    document.body.append(el);
  }
  return el;
}

/** Show a toast. Errors (status "danger") use role="alert". */
export function toast(opts: ToastOptions): HTMLElement {
  const status = opts.status ?? "info";
  const el = generated(document.createElement("div"));
  el.className = `at-toast at-toast--${status}`;
  el.setAttribute("role", status === "danger" ? "alert" : "status");
  const dot = document.createElement("span");
  dot.className = "at-toast__dot";
  dot.setAttribute("aria-hidden", "true");
  const text = document.createElement("p");
  text.className = "at-toast__text";
  text.textContent = opts.message;
  el.append(dot, text);
  if (opts.action) {
    const a = document.createElement(opts.action.href ? "a" : "button");
    a.className = "at-toast__action";
    a.textContent = opts.action.label;
    if (opts.action.href) a.setAttribute("href", opts.action.href);
    else a.setAttribute("type", "button");
    if (opts.action.onClick) a.addEventListener("click", opts.action.onClick);
    el.append(a);
  }
  const close = document.createElement("button");
  close.className = "at-icon-btn at-icon-btn--sm";
  close.type = "button";
  close.setAttribute("aria-label", isVi(document.documentElement.lang) ? "Đóng" : "Close");
  close.setAttribute("data-at-toast-close", "");
  close.setAttribute("data-at-wired", "");
  close.addEventListener("click", () => el.remove());
  close.innerHTML = `<svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="${spriteUrl()}#at-icon-x"/></svg>`;
  el.append(close);
  toaster().append(el);
  autoDismiss(el, opts.duration ?? DEFAULT_DURATION);
  return el;
}

/** Server-rendered toasts inside a toaster get the same close button and auto-dismiss. */
export const toastBehavior: Behavior = {
  name: "toast",
  selector: "[data-at-toaster]",
  attach(el) {
    const onClick = (e: Event) => {
      const btn = (e.target as Element).closest("[data-at-toast-close]");
      // toast() wires its own close buttons; this handles server-rendered ones.
      const t = btn && !btn.hasAttribute("data-at-wired") ? btn.closest<HTMLElement>(".at-toast") : null;
      if (t) dismiss(t);
    };
    el.addEventListener("click", onClick);
    const stops = [...el.querySelectorAll<HTMLElement>(".at-toast:not([data-at-generated])")].map((t) => autoDismiss(t, DEFAULT_DURATION));
    return () => {
      el.removeEventListener("click", onClick);
      stops.forEach((s) => s());
    };
  },
};
