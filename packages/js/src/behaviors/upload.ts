import { emit, isLocked, type Behavior } from "../core";
import { spriteUrl } from "../overlay";

const fmtSize = (n: number, lang: string) => {
  const units = ["B", "KB", "MB", "GB"];
  let i = 0;
  let v = n;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${new Intl.NumberFormat(lang, { maximumFractionDigits: i ? 1 : 0 }).format(v)} ${units[i]}`;
};

function accepts(file: File, accept: string): boolean {
  if (!accept.trim()) return true;
  return accept.split(",").map((a) => a.trim().toLowerCase()).some((a) => {
    if (a.startsWith(".")) return file.name.toLowerCase().endsWith(a);
    if (a.endsWith("/*")) return file.type.toLowerCase().startsWith(a.slice(0, -1));
    return file.type.toLowerCase() === a;
  });
}

/** File upload: drop zone, type/size validation, file list with progress; emits at:files with valid files. */
export const upload: Behavior = {
  name: "upload",
  selector: "[data-at-upload]",
  attach(el) {
    const input = el.querySelector<HTMLInputElement>(".at-upload__input");
    const list = el.querySelector<HTMLElement>(".at-upload__list");
    const error = el.querySelector<HTMLElement>(".at-upload__error");
    if (!input || !list) return;
    const lang = el.closest("[lang]")?.getAttribute("lang") || "vi";
    const vi = lang.startsWith("vi");
    const max = Number(el.getAttribute("data-max-size") || 0);
    /** Accepted files: the list and input.files always show exactly these. */
    let accepted: File[] = [];
    const syncInput = () => {
      const dt = new DataTransfer();
      accepted.forEach((f) => dt.items.add(f));
      input.files = dt.files;
    };
    const handle = (files: File[]) => {
      const errors: string[] = [];
      const ok: File[] = [];
      for (const f of files) {
        if (!accepts(f, input.accept)) errors.push(vi ? `${f.name}: định dạng không được hỗ trợ.` : `${f.name}: file type not allowed.`);
        else if (max && f.size > max) errors.push(vi ? `${f.name}: vượt quá dung lượng tối đa ${fmtSize(max, lang)}.` : `${f.name}: larger than ${fmtSize(max, lang)}.`);
        else ok.push(f);
      }
      if (error) {
        error.textContent = errors.join(" ");
        error.hidden = errors.length === 0;
      }
      const fresh = ok.filter((f) => !accepted.some((a) => a.name === f.name && a.size === f.size));
      accepted = input.multiple ? [...accepted, ...fresh] : fresh.slice(0, 1);
      if (!input.multiple) list.innerHTML = "";
      syncInput();
      for (const f of input.multiple ? fresh : fresh.slice(0, 1)) {
        const li = document.createElement("li");
        li.className = "at-upload__file";
        li.innerHTML = `<span class="at-upload__name"></span><span class="at-upload__size"></span><button class="at-icon-btn at-icon-btn--sm at-upload__remove" type="button"><svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="${spriteUrl()}#at-icon-x"/></svg></button><div class="at-progress" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100"><span class="at-progress__bar"></span></div>`;
        li.querySelector(".at-upload__name")!.textContent = f.name;
        li.querySelector(".at-upload__size")!.textContent = fmtSize(f.size, lang);
        li.querySelector(".at-upload__remove")!.setAttribute("aria-label", `${vi ? "Xoá" : "Remove"} ${f.name}`);
        li.querySelector(".at-progress")!.setAttribute("aria-label", f.name);
        li.querySelector(".at-upload__remove")!.addEventListener("click", () => {
          accepted = accepted.filter((a) => a !== f);
          syncInput();
          li.remove();
          emit(el, "at:change", { value: [...accepted] });
        });
        list.append(li);
      }
      if (ok.length) el.dispatchEvent(new CustomEvent("at:files", { bubbles: true, detail: { files: ok } }));
      if (fresh.length) emit(el, "at:change", { value: [...accepted] });
    };
    // The native input replaces its files on each pick: take the new ones, then restore the accepted set.
    const onChange = () => handle([...(input.files ?? [])].filter((f) => !accepted.includes(f)));
    // A disabled input takes no files (state-debt §7): not preventing dragover keeps the browser from dropping here.
    const onOver = (e: DragEvent) => {
      if (isLocked(input)) return;
      e.preventDefault();
      el.setAttribute("data-state", "dragover");
    };
    const onLeave = () => el.removeAttribute("data-state");
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      onLeave();
      if (isLocked(input)) return;
      handle([...(e.dataTransfer?.files ?? [])]);
    };
    input.addEventListener("change", onChange);
    el.addEventListener("dragover", onOver);
    el.addEventListener("dragleave", onLeave);
    el.addEventListener("drop", onDrop);
    return () => {
      input.removeEventListener("change", onChange);
      el.removeEventListener("dragover", onOver);
      el.removeEventListener("dragleave", onLeave);
      el.removeEventListener("drop", onDrop);
    };
  },
};
