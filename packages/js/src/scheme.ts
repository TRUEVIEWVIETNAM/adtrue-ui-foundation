// Colour scheme the user picked: "light" | "dark" | "system" (spec 2026-12-10-color-scheme-toggle).
// "system" removes data-theme so prefers-color-scheme decides. Safe to import on the server: nothing runs at import.

export type ColorScheme = "light" | "dark" | "system";

/** localStorage key and cookie name. The server may read the cookie to render data-theme on <html>. */
export const COLOR_SCHEME_KEY = "at-color-scheme";

export const isColorScheme = (v: unknown): v is ColorScheme => v === "light" || v === "dark" || v === "system";

/**
 * Inline script for <head> (before the stylesheet paints): applies the stored light / dark choice so the page
 * never flashes the other scheme. Shipped as adtrue-scheme.js; React: <ColorSchemeScript />.
 * "system" (or nothing stored) keeps whatever data-theme the server rendered. It also marks <html> with
 * data-at-scheme-script, so the toggle keeps its slot in the topbar (invisible) until adtrue.js reveals it.
 */
export const colorSchemeScript = `(function(){try{var d=document.documentElement,k="${COLOR_SCHEME_KEY}",v=null;d.setAttribute("data-at-scheme-script","");try{v=localStorage.getItem(k)}catch(e){}if(!v){var m=document.cookie.match(/(?:^|; )${COLOR_SCHEME_KEY}=([^;]*)/);v=m&&m[1]}if(v==="light"||v==="dark")d.setAttribute("data-theme",v)}catch(e){}})();`;

function readStorage(): string | null {
  try {
    return window.localStorage.getItem(COLOR_SCHEME_KEY);
  } catch {
    return null;
  }
}

function readCookie(): string | null {
  const m = document.cookie.match(new RegExp(`(?:^|; )${COLOR_SCHEME_KEY}=([^;]*)`));
  return m ? m[1] : null;
}

/** The scheme the user picked (localStorage, then the cookie), "system" when none. */
export function getColorScheme(): ColorScheme {
  if (typeof document === "undefined") return "system";
  const v = readStorage() ?? readCookie();
  return isColorScheme(v) ? v : "system";
}

/**
 * Sets data-theme on <html> for the scheme ("system" removes it). Does not store anything.
 * A page that drives data-theme itself (a docs site) puts data-at-scheme-manual on <html>: nothing here touches it.
 */
export function applyColorScheme(value: ColorScheme): void {
  const html = document.documentElement;
  if (html.hasAttribute("data-at-scheme-manual")) return;
  if (value === "system") html.removeAttribute("data-theme");
  else html.setAttribute("data-theme", value);
}

/**
 * Applies and remembers the scheme (localStorage + cookie, one year), then fires `at:schemechange`
 * `{ value }` on document when it changed so every toggle on the page follows.
 */
export function setColorScheme(value: ColorScheme): void {
  if (!isColorScheme(value) || typeof document === "undefined") return;
  const changed = getColorScheme() !== value;
  applyColorScheme(value);
  try {
    window.localStorage.setItem(COLOR_SCHEME_KEY, value);
  } catch {
    // Storage disabled: the cookie still carries the choice.
  }
  writeCookie(value);
  if (changed) document.dispatchEvent(new CustomEvent("at:schemechange", { detail: { value } }));
}

function writeCookie(value: ColorScheme): void {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COLOR_SCHEME_KEY}=${value}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}

/**
 * Brings the page in line with the stored choice, for pages whose head script is missing or old:
 * applies a stored light / dark (never "system", so a server-rendered data-theme stays) and renews the
 * cookie from localStorage so it does not expire while the choice is still remembered.
 */
export function syncColorScheme(): ColorScheme {
  const value = getColorScheme();
  if (value !== "system" && document.documentElement.getAttribute("data-theme") !== value) applyColorScheme(value);
  if (isColorScheme(readStorage())) writeCookie(value);
  return value;
}

/**
 * Follows choices made in other tabs (storage event): applies them and fires at:schemechange, once per page
 * even when several copies of @adtrue/js are loaded. Called by @adtrue/js on load; no-op on the server.
 */
export function watchColorScheme(): void {
  if (typeof window === "undefined") return;
  const g = globalThis as Record<symbol, unknown>;
  const k = Symbol.for("adtrue.ui.schemeWatch");
  if (g[k]) return;
  g[k] = true;
  window.addEventListener("storage", (e) => {
    if (e.key !== null && e.key !== COLOR_SCHEME_KEY) return;
    const value = getColorScheme();
    applyColorScheme(value);
    document.dispatchEvent(new CustomEvent("at:schemechange", { detail: { value } }));
  });
}
