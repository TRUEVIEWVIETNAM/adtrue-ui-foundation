import { init } from "./lib";

export * from "./lib";

if (typeof document !== "undefined" && !document.documentElement.hasAttribute("data-at-manual")) {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => init(document));
  else queueMicrotask(() => init(document));
}
