import { parseHTML } from "linkedom";
import { allClasses, BANNED_STATE_MODIFIERS, components, satisfies, stateSpec, type ComponentMeta, type StateId } from "@adtrue/css/registry";

export interface ComponentFinding {
  ruleId: "AT-CLASS-01" | "AT-STATE-01" | "AT-ARIA-01" | "AT-NEST-01" | "AT-DATE-01" | "AT-ACTIONS-01" | "AT-TOPBAR-01" | "AT-TABS-01" | "AT-DEPRECATED-01" | "AT-LINK-01" | "AT-TEXT-01" | "AT-RESULT-01" | "AT-INLINE-EDIT-01" | "AT-AI-01";
  offset: number;
  message?: string;
  fix?: string;
}

const known = allClasses(components);
const byRoot = new Map<string, ComponentMeta>(components.map((c) => [c.root, c]));

function levenshtein(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

function suggest(cls: string): string | undefined {
  let best: string | undefined;
  let score = 4;
  for (const k of known) {
    const s = levenshtein(cls, k);
    if (s < score) [best, score] = [k, s];
  }
  return best;
}

/** Modifier name → canonical state, for AT-STATE-01 (spec 2026-12-16-state-framework-design.md). */
const STATE_ALIAS: Record<string, StateId> = { error: "invalid", active: "selected" };

/** The canonical state an unknown `at-x--<state>` class tries to draw, if any. */
function stateOfModifier(cls: string): StateId | undefined {
  const m = /--([a-z]+)$/.exec(cls);
  if (!m || !(BANNED_STATE_MODIFIERS.includes(m[1]) || m[1] === "warning" || m[1] === "success")) return undefined;
  return STATE_ALIAS[m[1]] ?? (m[1] as StateId);
}

/** AT-CLASS-01 (and AT-STATE-01 for state-like modifiers) on class / className attribute strings (static only). */
export function checkClasses(text: string): ComponentFinding[] {
  const out: ComponentFinding[] = [];
  for (const m of text.matchAll(/(?<![\w-])(?:class|className)\s*=\s*(["'])([^"'{}$<>]*?)\1/g)) {
    let pos = m.index! + m[0].indexOf(m[2]);
    for (const cls of m[2].split(/(\s+)/)) {
      // Only class names: at-tabs__tab([^ (a regular expression in PHP) or at-x$1 is not a class someone wrote.
      if (/^at-[a-z0-9_-]+$/.test(cls) && !known.has(cls)) {
        const state = stateOfModifier(cls);
        const attrs = state ? stateSpec(state)?.attrs : undefined;
        if (state && attrs) {
          const spec = stateSpec(state)!;
          const use = spec.values ? attrs.map((a) => `${a}="${spec.values![0]}"`) : attrs;
          out.push({ ruleId: "AT-STATE-01", offset: pos, message: `"${cls}" draws a state with a class.`, fix: `Use ${use.join(" or ")} instead.` });
        } else {
          const s = suggest(cls);
          out.push({ ruleId: "AT-CLASS-01", offset: pos, message: `Unknown AdTRUE UI class "${cls}".`, fix: s ? `Did you mean "${s}"?` : undefined });
        }
      }
      pos += cls.length;
    }
  }
  return out;
}

/** The component (and whether it is the root) that owns a class name. */
function owner(cls: string): { meta: ComponentMeta; element?: string } | undefined {
  for (const c of components) {
    if (cls === c.root || cls.startsWith(`${c.root}--`) || (c.extraClasses ?? []).includes(cls)) return { meta: c };
    if (cls.startsWith(`${c.root}__`)) return { meta: c, element: cls.slice(c.root.length + 2).split("--")[0] };
  }
  return undefined;
}

const TEMPLATE = /<\?|<%|\{\{|\{%|\[\[|@\{/;

/** The raw start tag at `offset` (stops at the first ">" that does not close a template tag). */
function rawTag(text: string, offset: number): string {
  const end = /(?<![?%])>/g;
  end.lastIndex = offset;
  const m = end.exec(text);
  return text.slice(offset, m ? m.index + 1 : offset + 400);
}

/**
 * Inside a start tag, a PHP concatenation (`'<a href="' . url('x', array('a' => 1)) . '" aria-label="…">'`) is blanked
 * to spaces of the same length, so a ">" in the expression (=>, ->, $a > $b) does not end the tag early and the
 * attributes after it are read. Offsets are kept. A tag that ends inside the expression stays a template (skipped).
 */
const TEMPLATE_MARK = "{{}}";
export function blankConcat(text: string): string {
  const out = text.split("");
  // A PHP file's opening "<?php" with no "?>" after it would be parsed as a comment up to the first ">".
  const open = /^\s*<\?php\b/.exec(text);
  if (open && !text.includes("?>", open[0].length)) for (let k = 0; k < open[0].length; k++) out[k] = " ";
  let tagOpen = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "<" && /[a-zA-Z]/.test(text[i + 1] ?? "")) tagOpen = true;
    else if (ch === ">" && tagOpen) tagOpen = false;
    if (!tagOpen || (ch !== "'" && ch !== '"')) continue;
    const head = /^\s*\.\s*/.exec(text.slice(i + 1, i + 40));
    if (!head) continue;
    // Scan the PHP expression: parentheses, brackets and string literals, up to ". '" at depth 0.
    let j = i + 1 + head[0].length;
    let depth = 0;
    let end = -1;
    let addsAttributes = false;
    // Two literals joined ('"' . ' role="…"'): only the join goes.
    if (text[j] === ch) end = j + 1;
    for (; end < 0 && j < text.length && j < i + 2000; j++) {
      const c = text[j];
      if (c === "\n" && depth === 0) break;
      if (c === "'" || c === '"') {
        const close = text.indexOf(c, j + 1);
        if (close < 0) break;
        if (/\s[\w:-]+=/.test(text.slice(j + 1, close))) addsAttributes = true;
        j = close;
        continue;
      }
      if (c === "(" || c === "[") depth++;
      else if (c === ")" || c === "]") depth--;
      else if (c === "." && depth === 0) {
        const tail = /^\.\s*(['"])/.exec(text.slice(j, j + 40));
        if (tail && tail[1] === ch) {
          end = j + tail[0].length;
          break;
        }
      }
      else if (c === ";" && depth === 0) break;
    }
    if (end < 0) continue;
    for (let k = i; k < end; k++) if (out[k] !== "\n") out[k] = " ";
    // The expression adds attributes of its own (' . ($x ? ' aria-label="…"' : '') . '): a template, as before.
    if (addsAttributes) TEMPLATE_MARK.split("").forEach((c, k) => (out[i + k] = c));
    i = end - 1;
  }
  return out.join("");
}

/** AT-ARIA-01 and AT-NEST-01 over HTML-like markup. Elements whose start tag is generated by a template
 *  (e.g. `<?php print drupal_attributes($a) ?>`, `{{ .Attrs }}`) are skipped for ARIA: attributes may come from there.
 *  Nesting is only checked in full .html documents (partials legitimately start mid-component). */
export function checkStructure(source: string, opts: { nesting: boolean } = { nesting: true }): ComponentFinding[] {
  const out: ComponentFinding[] = [];
  // Same length and offsets as the source; tags read from here see past PHP concatenations.
  const text = blankConcat(source);
  const marked = text.replace(/<([a-zA-Z][\w-]*)(?=[\s>/])/g, (m, tag, off: number) => `<${tag} data-at-pos="${off}"`);
  const { document } = parseHTML(`<!doctype html><html><body>${marked}</body></html>`);
  const pos = (el: Element) => Number(el.getAttribute("data-at-pos") ?? 0);
  for (const c of components) {
    for (const req of c.aria) {
      let els: Element[] = [];
      try {
        els = [...document.querySelectorAll(req.selector)];
      } catch {
        continue;
      }
      for (const el of els) {
        if (TEMPLATE.test(rawTag(text, pos(el)))) continue;
        if (!satisfies(el, req.requires, req.forbids)) {
          const bad = (req.forbids ?? []).filter((a) => el.hasAttribute(a));
          const why = bad.length ? `remove ${bad.join(", ")}` : `needs ${req.requires.join(", ")}`;
          out.push({ ruleId: "AT-ARIA-01", offset: pos(el), message: `${c.name}: ${req.message} (${why}).` });
        }
      }
    }
  }
  checkDates(document, text, pos, out);
  checkActions(document, pos, out);
  checkTopbar(document, text, pos, out);
  checkTabs(document, pos, out);
  checkDeprecated(document, pos, out);
  checkLinks(document, pos, out);
  checkText(document, pos, out);
  checkResult(document, pos, out);
  checkAiLabel(document, pos, out);
  checkEventCalendar(document, pos, out);
  checkInlineEdit(document, pos, out);
  checkColorPicker(document, pos, out);
  checkMentions(document, pos, out);
  checkTreeRadios(document, text, pos, out);
  if (!opts.nesting) return out;
  for (const el of document.querySelectorAll("[class*='at-']")) {
    for (const cls of [...el.classList].filter((x) => x.startsWith("at-"))) {
      const o = owner(cls);
      if (!o?.element || (o.meta.freeElements ?? []).includes(o.element)) continue;
      const roots = [o.meta.root, ...(o.meta.extraClasses ?? [])];
      if (!roots.some((r) => el.closest(`.${r}`))) {
        out.push({ ruleId: "AT-NEST-01", offset: pos(el), message: `.${cls} should be inside .${o.meta.root}.` });
        break;
      }
    }
    for (const cls of el.classList) {
      const meta = byRoot.get(cls);
      if (!meta?.parents.length) continue;
      const parentRoot = [...(el.parentElement?.closest("[class*='at-']")?.classList ?? [])].find((x) => byRoot.has(x));
      if (parentRoot && !meta.parents.includes(parentRoot)) out.push({ ruleId: "AT-NEST-01", offset: pos(el), message: `.${cls} should be inside ${meta.parents.map((p) => `.${p}`).join(" or ")}.` });
    }
  }
  return out;
}

const PICKERS = ".at-datepicker, .at-daterange, .at-datetimepicker, .at-monthpicker, .at-timepicker";
const DATE_HINT: Record<string, string> = {
  date: "use Date picker (at-datepicker), or Date range picker (at-daterange) for a from–to filter.",
  "datetime-local": "use Date time picker (at-datetimepicker).",
  month: "use Month picker (at-monthpicker).",
  time: "use Time picker (at-timepicker).",
};

/** AT-DATE-01: native date / time inputs outside an AdTRUE picker. */
function checkDates(document: Document, text: string, pos: (el: Element) => number, out: ComponentFinding[]) {
  for (const el of document.querySelectorAll("input[type]")) {
    const type = (el.getAttribute("type") ?? "").toLowerCase();
    const hint = DATE_HINT[type];
    if (!hint || el.closest(PICKERS) || TEMPLATE.test(rawTag(text, pos(el)))) continue;
    out.push({ ruleId: "AT-DATE-01", offset: pos(el), message: `Bare ${type} input: ${hint}` });
  }
}

/** AT-ACTIONS-01: a row of buttons in a page header / card action area. */
function checkActions(document: Document, pos: (el: Element) => number, out: ComponentFinding[]) {
  for (const box of document.querySelectorAll(".at-page-header__actions, .at-card__actions")) {
    const cls = box.classList.contains("at-card__actions") ? "at-card__actions" : "at-page-header__actions";
    // The row itself: direct children, or children of a direct at-stack / at-button-group. Menu and popover
    // triggers (summary.at-btn) and buttons inside menus, popovers and dialogs are not part of the row.
    const row = [...box.children].flatMap((c) => (c.matches(".at-stack, .at-button-group") ? [...c.children] : [c]));
    const btns = row.filter((b) => b.classList.contains("at-btn"));
    const filled = btns.filter((b) => b.classList.contains("at-btn--filled")).length;
    if (btns.length >= 3)
      out.push({ ruleId: "AT-ACTIONS-01", offset: pos(box), message: `${btns.length} buttons in .${cls}: keep one primary action and move the rest into an at-menu ("Thao tác").` });
    if (filled >= 2) out.push({ ruleId: "AT-ACTIONS-01", offset: pos(box), message: `${filled} filled buttons in .${cls}: one primary action per area.` });
  }
}

/** AT-LINK-01: an at-link that opens a new tab needs rel="noopener" and a visually hidden hint (spec 2026-12-17-missing-components-design.md §4.1). */
function checkLinks(document: Document, pos: (el: Element) => number, out: ComponentFinding[]) {
  for (const a of document.querySelectorAll('.at-link[target="_blank"]')) {
    const rel = (a.getAttribute("rel") ?? "").split(/\s+/);
    if (!rel.includes("noopener") && !rel.includes("noreferrer"))
      out.push({ ruleId: "AT-LINK-01", offset: pos(a), message: 'An at-link with target="_blank" needs rel="noopener noreferrer".' });
    if (!a.querySelector(".at-sr-only"))
      out.push({ ruleId: "AT-LINK-01", offset: pos(a), message: 'An at-link with target="_blank" needs a visually hidden hint: <span class="at-sr-only">(mở tab mới)</span>.' });
  }
}

/** AT-TEXT-01: at-text copy buttons and --at-lines (spec 2026-12-17-missing-components-design.md §4.2). */
function checkText(document: Document, pos: (el: Element) => number, out: ComponentFinding[]) {
  for (const b of document.querySelectorAll(".at-text__copy")) {
    const target = b.getAttribute("data-at-copy");
    if (!target) out.push({ ruleId: "AT-TEXT-01", offset: pos(b), message: "at-text__copy needs data-at-copy with the id of the text to copy." });
    else if (!document.getElementById(target)) out.push({ ruleId: "AT-TEXT-01", offset: pos(b), message: `at-text__copy points at #${target}, which is not on the page.` });
    if (!b.getAttribute("aria-label")?.trim()) out.push({ ruleId: "AT-TEXT-01", offset: pos(b), message: 'at-text__copy needs an aria-label naming the field, e.g. "Chép stream key".' });
  }
  for (const el of document.querySelectorAll('.at-text[style*="--at-lines"]:not(.at-text--clamp)'))
    out.push({ ruleId: "AT-TEXT-01", offset: pos(el), message: "--at-lines only works with at-text--clamp." });
}

/** AT-RESULT-01: a result says what happened and offers the next step (spec 2026-12-17-missing-components-design.md §4.6). */
function checkResult(document: Document, pos: (el: Element) => number, out: ComponentFinding[]) {
  for (const r of document.querySelectorAll(".at-result")) {
    if (!r.querySelector(".at-result__title")) out.push({ ruleId: "AT-RESULT-01", offset: pos(r), message: "at-result needs an at-result__title saying what happened." });
    if (!r.querySelector(".at-result__actions :is(a, button)")) out.push({ ruleId: "AT-RESULT-01", offset: pos(r), message: "at-result needs at least one link or button in at-result__actions: a result always offers the next step." });
  }
}

/** AT-AI-01 (spec 2026-12-18-components-3d-design.md §5): an AI label says it is AI content and explains what the AI did. */
/** Event calendar (spec 2026-12-18-components-3d-design.md §1): weekday headers th scope="col", each day a time[datetime]. */
function checkEventCalendar(document: Document, pos: (el: Element) => number, out: ComponentFinding[]) {
  for (const grid of document.querySelectorAll(".at-event-calendar__grid")) {
    const ths = [...grid.querySelectorAll("thead th")];
    if (ths.length !== 7 || ths.some((th) => th.getAttribute("scope") !== "col"))
      out.push({ ruleId: "AT-ARIA-01", offset: pos(grid), message: 'event-calendar: the grid needs a thead with 7 th scope="col" (T2 … CN), so screen readers say the weekday of each cell.' });
    for (const td of grid.querySelectorAll("tbody td")) {
      const time = [...td.children].find((c) => c.matches("time.at-event-calendar__date"));
      // React writes dateTime; linkedom keeps the attribute's case.
      if (!(time?.getAttribute("datetime") || time?.getAttribute("dateTime")))
        out.push({ ruleId: "AT-ARIA-01", offset: pos(td), message: 'event-calendar: each day cell starts with <time class="at-event-calendar__date" datetime="YYYY-MM-DD">.' });
    }
  }
}

function checkAiLabel(document: Document, pos: (el: Element) => number, out: ComponentFinding[]) {
  for (const r of document.querySelectorAll(".at-ai-label")) {
    const name = r.querySelector(":scope > summary")?.getAttribute("aria-label")?.trim() ?? "";
    if (!/^(Nội dung do AI|AI-generated)/i.test(name))
      out.push({ ruleId: "AT-AI-01", offset: pos(r), message: 'The AI label trigger needs an aria-label that starts with "Nội dung do AI" (or "AI-generated"), e.g. "Nội dung do AI tạo: xem giải thích".' });
    if (!r.querySelector(":scope > .at-toggletip__content")?.textContent?.trim())
      out.push({ ruleId: "AT-AI-01", offset: pos(r), message: "The AI label needs an explanation in at-toggletip__content: what the AI did, when, and a reminder to check it." });
  }
}

/** Color picker (spec 2026-12-18-components-3e-design.md §1): a named colour input, and a contrast line when asked for. */
function checkColorPicker(document: Document, pos: (el: Element) => number, out: ComponentFinding[]) {
  for (const r of document.querySelectorAll(".at-color-picker")) {
    const native = r.querySelector(".at-color-picker__native");
    const id = native?.getAttribute("id");
    const labelled = native?.getAttribute("aria-label")?.trim() || (id && [...document.querySelectorAll("label[for]")].some((l) => l.getAttribute("for") === id));
    if (native && !labelled)
      out.push({ ruleId: "AT-ARIA-01", offset: pos(native), message: 'color-picker: the colour input needs a name: a <label for> pointing at its id, or aria-label in a fieldset.' });
    if (r.hasAttribute("data-at-contrast-with") && !r.querySelector(".at-color-picker__contrast"))
      out.push({ ruleId: "AT-ARIA-01", offset: pos(r), message: 'color-picker: data-at-contrast-with needs a <p class="at-field__hint at-color-picker__contrast" aria-live="polite"> to write the ratio into.' });
  }
}

/** Single trees (spec 2026-12-21-cloud-feedback-batch4-design.md, 95): one radio group, every node with a value. */
function checkTreeRadios(document: Document, text: string, pos: (el: Element) => number, out: ComponentFinding[]) {
  for (const tree of document.querySelectorAll('.at-tree[data-at-tree-check="single"]')) {
    let name: string | undefined;
    let mixed = false;
    for (const r of tree.querySelectorAll(".at-tree__check")) {
      if (TEMPLATE.test(rawTag(text, pos(r)))) continue;
      const own = r.getAttribute("name");
      if (!own || !r.hasAttribute("value"))
        out.push({ ruleId: "AT-ARIA-01", offset: pos(r), message: 'tree-select: each radio of a single tree needs name and value (value="" is allowed, for "all").' });
      if (!own) continue;
      name ??= own;
      if (own !== name && !mixed) {
        mixed = true;
        out.push({ ruleId: "AT-ARIA-01", offset: pos(r), message: `tree-select: the radios of a single tree share one name ("${name}"), or the form sends two values.` });
      }
    }
  }
}

/** Mentions (spec 2026-12-18-components-3e-design.md §2): a textarea and a datalist of people with ids. */
function checkMentions(document: Document, pos: (el: Element) => number, out: ComponentFinding[]) {
  for (const r of document.querySelectorAll(".at-mentions")) {
    const input = r.querySelector(".at-mentions__input");
    if (input && input.tagName.toLowerCase() !== "textarea")
      out.push({ ruleId: "AT-ARIA-01", offset: pos(input), message: "mentions: at-mentions__input must be a <textarea> (the list follows the caret's line)." });
    const people = r.querySelector("datalist.at-mentions__people");
    if (!people) out.push({ ruleId: "AT-ARIA-01", offset: pos(r), message: 'mentions: put the people in <datalist class="at-mentions__people"> inside at-mentions.' });
    for (const o of people?.querySelectorAll("option") ?? [])
      if (!o.getAttribute("data-id")) out.push({ ruleId: "AT-ARIA-01", offset: pos(o), message: 'mentions: each person needs data-id (sent in mentions[]); the value is the name shown.' });
  }
}

/** AT-INLINE-EDIT-01 (spec 2026-12-17-components-3b-design.md §4): an inline edit carries its own <form>, so it must not sit in another one. */
function checkInlineEdit(document: Document, pos: (el: Element) => number, out: ComponentFinding[]) {
  for (const r of document.querySelectorAll(".at-inline-edit")) {
    if (r.parentElement?.closest("form")) out.push({ ruleId: "AT-INLINE-EDIT-01", offset: pos(r), message: "at-inline-edit has its own form and must not be inside another <form>: nested forms are invalid HTML and Save would submit the outer form. Move it out of the page form, or use a plain field in that form." });
  }
}

/** Deprecated modifiers that a rule of their own already reports with a better fix. */
const DEPRECATED_HANDLED = new Set(["at-tabs--pills"]);

/**
 * AT-DEPRECATED-01: a modifier listed in a component's `deprecated` (spec 2026-12-16-state-debt-design.md §9), or the root
 * of a component with `deprecatedComponent` (spec 2026-12-18-own-components-review-design.md §3.2): one warning per root.
 */
function checkDeprecated(document: Document, pos: (el: Element) => number, out: ComponentFinding[]) {
  for (const c of components) {
    const dc = c.deprecatedComponent;
    if (dc)
      for (const el of document.querySelectorAll(`.${c.root}`))
        out.push({
          ruleId: "AT-DEPRECATED-01",
          offset: pos(el),
          message: `${c.root} is deprecated since ${dc.since}: ${dc.use.en}.`,
          fix: `Rename the classes: ${Object.entries(dc.map).map(([from, to]) => `${from} → ${to}`).join(", ")}.`,
        });
  }
  for (const c of components)
    for (const d of c.deprecated ?? []) {
      const cls = `${c.root}--${d.modifier}`;
      if (DEPRECATED_HANDLED.has(cls)) continue;
      for (const el of document.querySelectorAll(`.${cls}`))
        out.push({ ruleId: "AT-DEPRECATED-01", offset: pos(el), message: `${cls} is deprecated since ${d.since}: ${d.use.en}.`, fix: `Replace ${cls}: ${d.use.en}.` });
    }
}

/** AT-TABS-01: tabs used as a range switch, a filter or buttons (pills, aria-pressed, inside role=group). */
function checkTabs(document: Document, pos: (el: Element) => number, out: ComponentFinding[]) {
  const use = "use segmented for a range or view, quick-filter for a list filter, preset to fill form fields";
  for (const t of document.querySelectorAll(".at-tabs--pills"))
    out.push({ ruleId: "AT-TABS-01", offset: pos(t), message: `at-tabs--pills is deprecated since 1.18: ${use}.` });
  for (const t of document.querySelectorAll(".at-tabs__tab[aria-pressed]"))
    out.push({ ruleId: "AT-TABS-01", offset: pos(t), message: `A tab with aria-pressed is a toggle button, not a tab: ${use}.` });
  for (const t of document.querySelectorAll("[role='group'] .at-tabs"))
    if (!t.classList.contains("at-tabs--pills"))
      out.push({ ruleId: "AT-TABS-01", offset: pos(t), message: `Tabs inside role="group" act as a filter or buttons: ${use}.` });
}

/** AT-TOPBAR-01: keep context on the left and avoid bare text, forms, page CTAs, nav or headings in .at-topbar. */
function checkTopbar(document: Document, text: string, pos: (el: Element) => number, out: ComponentFinding[]) {
  for (const bar of document.querySelectorAll(".at-topbar")) {
    if (TEMPLATE.test(rawTag(text, pos(bar)))) continue;
    if (!bar.querySelector(".at-topbar__title, .at-topbar__crumb")) {
      out.push({
        ruleId: "AT-TOPBAR-01",
        offset: pos(bar),
        message: "Topbar has no left context: add .at-topbar__title or .at-topbar__crumb on the left.",
      });
    }
    for (const child of bar.children) {
      if (child.tagName === "SCRIPT" || child.tagName === "STYLE" || child.hasAttribute("hidden")) continue;
      if (TEMPLATE.test(rawTag(text, pos(child)))) continue;
      if (child.classList.contains("at-btn") && !child.matches(".at-menu__trigger, .at-popover__trigger")) {
        out.push({
          ruleId: "AT-TOPBAR-01",
          offset: pos(child),
          message: "Page action button (.at-btn) directly in .at-topbar: move page CTAs to .at-page-header__actions.",
        });
      } else if (child.tagName === "FORM" && !child.classList.contains("at-search")) {
        out.push({
          ruleId: "AT-TOPBAR-01",
          offset: pos(child),
          message: "Form directly in .at-topbar: move sign-out forms into the account menu (details.at-menu.at-menu--end).",
        });
      } else if (child.tagName === "NAV" || /^H[1-6]$/.test(child.tagName)) {
        out.push({
          ruleId: "AT-TOPBAR-01",
          offset: pos(child),
          message: `<${child.tagName.toLowerCase()}> directly in .at-topbar: main navigation belongs in .at-sidebar and page titles in .at-page-header.`,
        });
      } else if (/^(A|BUTTON|SPAN|P)$/.test(child.tagName) && ![...child.classList].some((c) => c.startsWith("at-"))) {
        out.push({
          ruleId: "AT-TOPBAR-01",
          offset: pos(child),
          message: `Bare <${child.tagName.toLowerCase()}> directly in .at-topbar: use topbar elements or move user info and sign-out into the account menu.`,
        });
      }
    }
  }
}
