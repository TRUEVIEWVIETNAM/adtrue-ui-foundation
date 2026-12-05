import { generated, type Behavior } from "../core";

/** Copy button: copies the text (or, for an input / textarea, the value) of the element whose id is in data-at-copy, then says "Đã chép" for 2 s. */
export const copy: Behavior = {
  name: "copy",
  selector: "[data-at-copy]",
  attach(btn) {
    const vi = (btn.closest("[lang]")?.getAttribute("lang") || "vi").startsWith("vi");
    const status = generated(document.createElement("span"));
    status.className = "at-sr-only";
    status.setAttribute("role", "status");
    btn.after(status);
    const wasHidden = btn.hidden;
    btn.hidden = false; // data-at-js-only: usable once JS runs
    let timer = 0;
    const onClick = async () => {
      const source = document.getElementById(btn.getAttribute("data-at-copy") ?? "");
      if (!source) return;
      try {
        const text = source instanceof HTMLInputElement || source instanceof HTMLTextAreaElement ? source.value : (source.textContent ?? "");
        await navigator.clipboard.writeText(text);
        status.textContent = vi ? "Đã chép" : "Copied";
      } catch {
        status.textContent = vi ? "Không chép được" : "Copy failed";
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(() => (status.textContent = ""), 2000);
    };
    btn.addEventListener("click", onClick);
    return () => {
      window.clearTimeout(timer);
      btn.removeEventListener("click", onClick);
      btn.hidden = wasHidden;
      status.remove();
    };
  },
};
