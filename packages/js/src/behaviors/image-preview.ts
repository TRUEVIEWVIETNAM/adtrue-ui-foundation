import { controllers, emit, generated, shared, type Behavior } from "../core";
import { restoreFocus, trapFocus } from "../focus";
import { spriteUrl } from "../overlay";

/** Id of the one dialog shared by every thumbnail on the page. */
export const IMAGE_PREVIEW_ID = "at-image-preview-1";

interface Session {
  links: HTMLAnchorElement[];
  index: number;
  /** Link the dialog was opened from: events come from it, controllers live on it. */
  opener: HTMLAnchorElement;
  /** Gets focus back on close. */
  returnTo: HTMLElement | null;
  quietClose: boolean;
  release?: () => void;
}
/** Shared by every copy of @adtrue/js on the page (the dialog is shared too). */
const state = shared("imagePreview", () => ({ session: null as Session | null, attached: 0 }));

const group = (a: Element) => a.getAttribute("data-at-preview") ?? "";
function groupOf(link: HTMLAnchorElement): HTMLAnchorElement[] {
  const g = group(link);
  return [...document.querySelectorAll<HTMLAnchorElement>("a[data-at-preview][href]")].filter((a) => group(a) === g);
}
const altOf = (a: HTMLAnchorElement) => a.querySelector("img")?.getAttribute("alt") || a.getAttribute("aria-label") || "";
const captionOf = (a: HTMLAnchorElement) =>
  a.closest("figure")?.querySelector("figcaption")?.textContent?.trim() || a.getAttribute("data-at-caption") || altOf(a);

const part = <T extends HTMLElement>(d: HTMLDialogElement, name: string) => d.querySelector<T>(`.at-image-preview__${name}`)!;

function build(): HTMLDialogElement {
  const sprite = spriteUrl();
  const icon = (n: string) => `<svg class="at-icon" width="20" height="20" aria-hidden="true" focusable="false"><use href="${sprite}#at-icon-${n}"/></svg>`;
  const d = generated(document.createElement("dialog"));
  d.className = "at-image-preview";
  d.id = IMAGE_PREVIEW_ID;
  d.setAttribute("aria-labelledby", `${IMAGE_PREVIEW_ID}-caption`);
  d.innerHTML =
    `<div class="at-image-preview__bar"><p class="at-image-preview__count" aria-live="polite"></p>` +
    `<a class="at-icon-btn at-image-preview__original" href="#" target="_blank" rel="noopener" aria-label="Mở ảnh gốc">${icon("external-link")}</a>` +
    `<button class="at-icon-btn at-image-preview__close" type="button" aria-label="Đóng">${icon("x")}</button></div>` +
    `<figure class="at-image-preview__stage"><img class="at-image-preview__image" alt="">` +
    `<span class="at-spinner at-image-preview__spinner" role="status" aria-label="Đang tải ảnh" hidden></span>` +
    `<div class="at-image-preview__error" role="alert" hidden><p>Không tải được ảnh</p><a href="#" target="_blank" rel="noopener">Mở ảnh gốc</a></div>` +
    `<figcaption class="at-image-preview__caption" id="${IMAGE_PREVIEW_ID}-caption"></figcaption></figure>` +
    `<button class="at-icon-btn at-image-preview__prev" type="button" aria-label="Ảnh trước">${icon("chevron-left")}</button>` +
    `<button class="at-icon-btn at-image-preview__next" type="button" aria-label="Ảnh sau">${icon("chevron-right")}</button>`;
  const img = part<HTMLImageElement>(d, "image");
  const loaded = (ok: boolean) => {
    const s = state.session;
    if (!s || img.getAttribute("src") !== s.links[s.index]?.getAttribute("href")) return;
    part(d, "spinner").hidden = true;
    img.hidden = !ok;
    part(d, "error").hidden = ok;
    if (ok) d.removeAttribute("data-state");
    else d.setAttribute("data-state", "error");
  };
  img.addEventListener("load", () => loaded(true));
  img.addEventListener("error", () => loaded(false));
  d.addEventListener("click", (e) => {
    const t = e.target as Element;
    if (t === d) d.close();
    else if (t.closest(".at-image-preview__close")) d.close();
    else if (t.closest(".at-image-preview__prev")) step(-1);
    else if (t.closest(".at-image-preview__next")) step(1);
  });
  d.addEventListener("keydown", (e) => {
    const s = state.session;
    if (!s) return;
    const to = { ArrowLeft: s.index - 1, ArrowRight: s.index + 1, Home: 0, End: s.links.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    go(to);
  });
  d.addEventListener("close", () => {
    const s = state.session;
    state.session = null;
    if (!s) return;
    s.release?.();
    restoreFocus(s.returnTo);
    if (!s.quietClose) emit(s.opener, "at:openchange", { open: false });
  });
  document.body.append(d);
  return d;
}

const dialog = () => document.getElementById(IMAGE_PREVIEW_ID) as HTMLDialogElement | null;

/** Draw image `i` of the open session. */
function show(i: number): void {
  const d = dialog();
  const s = state.session;
  if (!d || !s) return;
  const n = s.links.length;
  s.index = Math.max(0, Math.min(n - 1, i));
  const a = s.links[s.index];
  const href = a.getAttribute("href") ?? "";
  const img = part<HTMLImageElement>(d, "image");
  const count = part(d, "count");
  count.hidden = n < 2;
  count.textContent = `${s.index + 1} / ${n}`;
  for (const [name, off] of [["prev", s.index === 0], ["next", s.index === n - 1]] as const) {
    const b = part<HTMLButtonElement>(d, name);
    b.hidden = n < 2;
    b.disabled = off;
  }
  part(d, "caption").textContent = captionOf(a);
  part<HTMLAnchorElement>(d, "original").href = href;
  part(d, "error").querySelector("a")!.setAttribute("href", href);
  if (img.getAttribute("src") !== href) {
    d.setAttribute("data-state", "loading");
    part(d, "error").hidden = true;
    part(d, "spinner").hidden = false;
    img.hidden = false;
    img.alt = altOf(a);
    img.setAttribute("src", href);
    if (img.complete && img.naturalWidth > 0) {
      part(d, "spinner").hidden = true;
      d.removeAttribute("data-state");
    }
  }
  // A button that just got disabled at an end would drop focus to the page.
  const active = document.activeElement as HTMLButtonElement | null;
  if (active && d.contains(active) && active.disabled) part(d, "close").focus();
}

/** Move to image `i` as people do: draw it and emit at:change. */
function go(i: number): void {
  const s = state.session;
  if (!s) return;
  const to = Math.max(0, Math.min(s.links.length - 1, i));
  if (to === s.index) return;
  show(to);
  emit(s.opener, "at:change", { value: s.index, index: s.index, href: s.links[s.index].getAttribute("href") });
}
const step = (by: number) => state.session && go(state.session.index + by);

function open(link: HTMLAnchorElement, returnTo: HTMLElement | null, quiet: boolean): void {
  const d = dialog() ?? build();
  const links = groupOf(link);
  const index = Math.max(0, links.indexOf(link));
  const prev = state.session;
  state.session = { links, index: -1, opener: link, returnTo: prev?.returnTo ?? returnTo, quietClose: false, release: prev?.release };
  show(index);
  if (!d.open) {
    d.showModal();
    state.session.release = trapFocus(d);
  }
  part(d, "close").focus();
  if (!quiet) emit(link, "at:openchange", { open: true });
}

function close(quiet: boolean): void {
  const d = dialog();
  if (!d?.open || !state.session) return;
  state.session.quietClose = quiet;
  d.close();
}

/**
 * Image preview (spec 2026-12-18-components-3d-design.md §2): a thumbnail link with data-at-preview="<group>" opens the
 * shared modal dialog on its image; the links of the same group are the images people move through.
 */
export const imagePreview: Behavior = {
  name: "imagePreview",
  selector: "a[data-at-preview]",
  attach(el) {
    const link = el as HTMLAnchorElement;
    state.attached++;
    const onClick = (e: MouseEvent) => {
      // Ctrl / Cmd / Shift / middle click keep the browser's own "open in a new tab".
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !link.hasAttribute("href")) return;
      e.preventDefault();
      open(link, link, false);
    };
    link.addEventListener("click", onClick);
    const sameGroup = () => !!state.session && group(state.session.opener) === group(link);
    controllers.set(link, {
      setOpen(o) {
        if (o && !(dialog()?.open && sameGroup())) open(link, document.activeElement as HTMLElement | null, true);
        else if (!o && sameGroup()) close(true);
      },
      setValue(v) {
        const i = Number(v);
        if (sameGroup() && Number.isInteger(i)) show(i);
      },
    });
    return () => {
      link.removeEventListener("click", onClick);
      controllers.delete(link);
      if (state.session?.links.includes(link)) close(true);
      if (--state.attached === 0) dialog()?.remove();
    };
  },
};
