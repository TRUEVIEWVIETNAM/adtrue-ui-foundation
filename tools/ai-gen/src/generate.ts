import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readdirSync } from "node:fs";
import { components as cssComponents, type ComponentMeta } from "@adtrue/css/registry";
import { rules as lintRules, type Rule } from "@adtrue/lint";
import type { TokenJson } from "@adtrue/tokens";
import { readReactApi, type ReactComponentApi } from "./react-props";

export interface AiInput {
  rules: Rule[];
  tokens: Record<string, TokenJson>;
  icons: string[];
  version: string;
  components: ComponentMeta[];
  /** component name -> example file -> html */
  examples: Record<string, Record<string, string>>;
  /** @adtrue/react: component name -> API and example file (.tsx) -> code */
  react: Record<string, ReactComponentApi & { examples: Record<string, string> }>;
}

/** Read the real inputs from a built repo (tokens dist, lint rules, icon list). */
export function loadInputs(repo: string): AiInput {
  const read = (p: string) => JSON.parse(readFileSync(join(repo, p), "utf8"));
  return {
    rules: lintRules,
    tokens: read("packages/tokens/dist/tokens.json"),
    icons: read("packages/icons/icons.json"),
    version: read("packages/tokens/package.json").version,
    components: cssComponents,
    examples: Object.fromEntries(
      cssComponents.map((c) => {
        const dir = join(repo, "packages", "css", "src", "components", c.name, "examples");
        return [c.name, Object.fromEntries(readdirSync(dir).sort().map((f) => [f, readFileSync(join(dir, f), "utf8")]))];
      }),
    ),
    react: loadReact(join(repo, "packages", "react")),
  };
}

function loadReact(reactDir: string): AiInput["react"] {
  const api = readReactApi(reactDir);
  return Object.fromEntries(
    Object.entries(api).map(([name, a]) => {
      const dir = join(reactDir, "examples", name);
      const examples = existsSync(dir) ? Object.fromEntries(readdirSync(dir).sort().map((f) => [f, readFileSync(join(dir, f), "utf8")])) : {};
      return [name, { ...a, examples }];
    }),
  );
}

function reactSection(c: ComponentMeta, r: AiInput["react"][string] | undefined): string[] {
  if (!r) return ["Not available in @adtrue/react; render the HTML above."];
  const fence = (code: string) => ["```tsx", code.trim(), "```"].join("\n");
  const out = [
    `Import from \`@adtrue/react\`: ${r.components.map((x) => `\`${x}\``).join(", ")}.`,
    r.client
      ? `Client component (\`"use client"\`): it attaches the \`${c.behavior ?? "?"}\` behavior from @adtrue/js on mount and removes it on unmount. Use it from Server Components freely; only event-handler props need a client parent.`
      : "Server-safe: no hooks and no JavaScript; use it in React Server Components.",
    "",
    fence(r.examples["basic.tsx"] ?? ""),
  ];
  for (const ex of c.examples.filter((e) => e.file !== "basic.html" && e.file !== "longtext.html")) {
    const code = r.examples[ex.file.replace(/\.html$/, ".tsx")];
    if (code) out.push("", `### ${ex.title.en} (React)`, "", fence(code));
  }
  const main = r.components[0];
  out.push("", `### Props of \`${main}\``, "");
  if (r.props.length) {
    out.push("| Prop | Type | Required | Description |", "|---|---|---|---|",
      ...r.props.map((p) => `| \`${p.name}\` | \`${cell(p.type)}\` | ${p.required ? "yes" : "no"} | ${cell(p.description)} |`));
  } else out.push("No own props.");
  if (r.extends.length) out.push("", `Also accepts: ${r.extends.map((e) => `\`${e}\``).join(", ")} (passed to the underlying element).`);
  return out;
}

function componentMd(c: ComponentMeta, examples: Record<string, string>, version: string, react?: AiInput["react"][string]): string {
  const fence = (html: string) => ["```html", html.trim(), "```"].join("\n");
  const out = [header(version), `# ${c.title.en}`, "", `Class root: \`${c.root}\` · group: ${c.group}${c.behavior ? ` · JS behavior: \`data-at-${c.behavior}\`` : ""}`, "",
    "## Purpose", "", c.summary.en, "",
    "## Use when", "", ...c.use.en.map((u) => `- ${u}`), "",
    "## Do not use when", "", ...c.avoid.en.map((u) => `- ${u}`), "",
    "## HTML", "", fence(examples["basic.html"] ?? "")];
  for (const ex of c.examples.filter((e) => e.file !== "basic.html" && e.file !== "longtext.html")) {
    out.push("", `### ${ex.title.en}`, "", fence(examples[ex.file] ?? ""));
  }
  out.push("", "## React", "", ...reactSection(c, react), "",
    "## Variants", "",
    `- Modifiers: ${c.modifiers.length ? c.modifiers.map((m) => `\`${c.root}--${m}\``).join(", ") : "none"}`,
    `- Elements: ${c.elements.length ? c.elements.map((e) => `\`${c.root}__${e}\``).join(", ") : "none"}`,
    ...(c.extraClasses?.length ? [`- Also: ${c.extraClasses.map((x) => `\`${x}\``).join(", ")}`] : []),
    ...(c.freeElements?.length ? [`- May sit outside \`${c.root}\`: ${c.freeElements.map((e) => `\`${c.root}__${e}\``).join(", ")}`] : []),
    "",
    "## States", "",
    ...(c.states.length ? c.states.map((st) => `- \`${st.attr}\`${st.values ? ` = ${st.values.map((v) => `\`${v}\``).join(" / ")}` : ""}: ${st.meaning}`) : ["- No special states."]),
    "",
    "## Accessibility", "",
    ...c.a11y.map((a) => `- ${a}`),
    ...c.aria.map((a) => `- MUST: \`${a.selector}\` has ${a.requires.map((r) => r.split("|").map((x) => `\`${x}\``).join(" or ")).join(", ")} — ${a.message} (AT-ARIA-01)`),
    "",
    "## Without JavaScript", "", c.noJs, "",
    "## Common mistakes", "",
    ...(c.mistakes.length ? c.mistakes.flatMap((m) => [`- Wrong: \`${m.bad}\``, `  Right: \`${m.good}\``, `  Why: ${m.why}`]) : ["- Inventing classes or inline styles instead of the classes above (AT-CLASS-01, AT-STYLE-01)."]),
    "");
  return out.join("\n");
}

function componentsJson(input: AiInput) {
  return {
    $meta: { generated: `tools/ai-gen; do not edit; version ${input.version}`, version: input.version },
    components: Object.fromEntries(
      input.components.map((c) => [
        c.name,
        {
          group: c.group,
          title: c.title.en,
          root: c.root,
          modifiers: c.modifiers,
          elements: c.elements,
          freeElements: c.freeElements ?? [],
          extraClasses: c.extraClasses ?? [],
          states: c.states,
          aria: c.aria,
          parents: c.parents,
          behavior: c.behavior ?? null,
          noJs: c.noJs,
          files: { doc: `components/${c.name}.md`, examples: c.examples.map((e) => e.file) },
          react: input.react[c.name]
            ? {
                import: "@adtrue/react",
                components: input.react[c.name].components,
                client: input.react[c.name].client,
                props: input.react[c.name].props,
                extends: input.react[c.name].extends,
              }
            : null,
        },
      ]),
    ),
  };
}

const header = (v: string) => `<!-- generated by tools/ai-gen; do not edit; version ${v} -->`;
const cell = (s = "") => s.replace(/\|/g, "\\|").replace(/\n/g, " ");

const GROUPS: [string, (n: string) => boolean][] = [
  ["Color", (n) => n.startsWith("color-")],
  ["Typography", (n) => n.startsWith("font-") || n.startsWith("line-height-")],
  ["Spacing", (n) => n.startsWith("space-")],
  ["Radius", (n) => n.startsWith("radius-")],
  ["Shadow (overlays only)", (n) => n.startsWith("shadow-")],
  ["Motion", (n) => n.startsWith("duration-") || n.startsWith("easing-")],
  ["Breakpoints", (n) => n.startsWith("breakpoint-")],
  ["Z-index", (n) => n.startsWith("z-")],
];

const VISUAL_DIRECTION = [
  "Cards, panels, stat tiles and table rows MUST NOT be filled with brand or status colors; surfaces are `color-surface` with a 1px `color-border`.",
  "Gradients MUST NOT be used anywhere except the AdTRUE logo.",
  "Brand purple (`color-primary`) MUST NOT cover more than about 5% of a screen; it is only for the primary button, the selected nav item, links and focus.",
  "Shadows MUST NOT be used on static elements; only menus, popovers, tooltips (`shadow-overlay`) and dialogs/drawers (`shadow-dialog`).",
  "Status MUST NOT be shown as large colored blocks; use a status dot or `color-<status>-text` on `color-<status>-subtle`.",
  "The navy sidebar color (`color-sidebar-bg`) MUST NOT be used outside the app sidebar and the sign-in brand panel.",
  "Montserrat or any other font MUST NOT be used for UI text; the logo is an image.",
  "Transitions and animations MUST NOT use hard-coded durations; use `var(--at-duration-*)`, which drops to 0ms under `prefers-reduced-motion: reduce`.",
];

const REACT_RULES = [
  "## React / Next.js", "",
  "`@adtrue/react` renders exactly the HTML in each component file and reuses `@adtrue/js` for behavior. It is not on npm: install the release tarballs.", "",
  "```bash",
  "pnpm add ./vendor/adtrue-react-<version>.tgz ./vendor/adtrue-js-<version>.tgz ./vendor/adtrue-icons-<version>.tgz",
  "```", "",
  "- Copy the `@adtrue/css` dist to `public/adtrue-ui/` and load `adtrue-reset.css` then `adtrue.css` with `<link>` tags in the root layout. Do NOT add the `adtrue.js` script tag: React components load @adtrue/js themselves.",
  "- MUST NOT call `AdtrueUI.init` / `AdtrueUI.destroy` (or `init`/`destroy` from @adtrue/js) in React code; client components attach and detach their behavior on mount and unmount.",
  "- Static components (no `\"use client\"`, see `react.client` in components.json) MUST stay usable in Server Components: never add hooks to them in app code wrappers that are not marked `\"use client\"`.",
  "- Next.js: set `experimental.optimizePackageImports: [\"@adtrue/react\"]` in next.config, otherwise every page ships every client component and @adtrue/js.",
  "- When the dist is not served at `/adtrue-ui` (for example under a Next.js `basePath`), set the build-time env `ADTRUE_UI_BASE` to its URL (Next.js: `env: { ADTRUE_UI_BASE: `${basePath}/adtrue-ui` }` in next.config). Icons (sprite) and `ADTRUE_UI_BASE` from `@adtrue/icons` follow it; a single `<Icon sprite=\"…\">` prop overrides one icon.",
  "- Controlled props: pickers, tabs, dialogs and menus take `value`/`onValueChange` or `open`/`onOpenChange`; the parent's value wins after every user change.",
  "- Prefer the component's own props and parts over adding `className`; `className` is merged onto the root and must still use only registry classes (AT-CLASS-01).",
];

function rulesMd(input: AiInput): string {
  const out = [header(input.version), "# AdTRUE UI rules", "",
    "Normative rules. MUST / MUST NOT are requirements; SHOULD is a strong default. Rule IDs match the `adtrue-ui check` output.", ""];
  const categories = [...new Set(input.rules.map((r) => r.category))];
  for (const cat of categories) {
    out.push(`## ${cat[0].toUpperCase()}${cat.slice(1)}`, "");
    for (const r of input.rules.filter((x) => x.category === cat)) {
      const lang = r.exampleFile?.endsWith(".tsx") ? "tsx" : r.exampleFile?.endsWith(".html") ? "html" : "css";
      out.push(`### ${r.id}: ${r.title}`, "", `**Level:** ${r.level}`, "", r.statement, "", `*Why:* ${r.rationale}`, "",
        "Bad:", "", "```" + lang, r.bad, "```", "", "Good:", "", "```" + lang, r.good, "```", "", `**Fix:** ${r.fix}`, "");
    }
  }
  out.push("## JavaScript (optional behaviors)", "",
    "Everything static works without JavaScript. Interactive components (menus, dialogs, tabs, pickers, table sort…) get their full behavior from `adtrue.js`, which ships in the dist next to `adtrue.css`.", "",
    "```html", '<link rel="stylesheet" href="/adtrue-ui/adtrue.css">', '<script src="/adtrue-ui/adtrue.js" defer></script>', "```", "",
    "- `adtrue.js` initialises the whole document on DOMContentLoaded. Elements opt in through their `data-at-<behavior>` attribute (listed per component in components.json).",
    "- Put `data-at-manual` on `<html>` to skip auto-init and call `AdtrueUI.init()` yourself.",
    "- After inserting markup (AJAX, client rendering) call `AdtrueUI.init(container)`; before removing or replacing markup call `AdtrueUI.destroy(container)`. Both are idempotent.",
    "- Toasts from code: `AdtrueUI.toast({ message, status: \"success\" | \"warning\" | \"danger\" | \"info\", action?, duration? })`.",
    "- In bundlers import the ESM build (`adtrue.esm.js`) instead of the script tag.",
    "- MUST NOT re-implement these behaviors with custom JavaScript or jQuery plugins.",
    "",
    "Drupal 7 (attach on every AJAX insert, detach before Drupal removes markup):", "",
    "```js",
    "Drupal.behaviors.adtrueUi = {",
    "  attach: function (context) { window.AdtrueUI && AdtrueUI.init(context); },",
    "  detach: function (context, settings, trigger) { if (trigger === 'unload' && window.AdtrueUI) AdtrueUI.destroy(context); }",
    "};",
    "```", "",
    ...REACT_RULES, "",
    "## Visual direction (non-lintable, MUST follow)", "",
    "The approved direction is enterprise and restrained. These cannot all be linted; follow them anyway.", "",
    ...VISUAL_DIRECTION.map((l) => `- ${l}`), "");
  return out.join("\n");
}

function tokensMd(input: AiInput): string {
  const entries = Object.entries(input.tokens);
  const semantic = entries.filter(([, t]) => t.tier !== "primitive");
  const out = [header(input.version), "# AdTRUE UI tokens", "",
    "Use semantic tokens through their CSS variable. Light is the default; dark applies with the OS setting or `<html data-theme=\"dark\">` (`data-theme=\"light\"` forces light).", "",
    "## How to use", "",
    "Plain CSS (load `adtrue.css` or `@adtrue/tokens/tokens.css` first):", "",
    "```css", ".panel {", "  background: var(--at-color-surface);", "  border: 1px solid var(--at-color-border);",
    "  border-radius: var(--at-radius-md);", "  padding: var(--at-space-4);", "  color: var(--at-color-text);", "}", "```", "",
    "Tailwind v4 (import after `tailwindcss`; it loads tokens.css itself and removes Tailwind's default palette, so only AdTRUE utilities exist and dark mode follows):", "",
    "```css", '@import "tailwindcss";', '@import "@adtrue/tokens/tailwind.css";', "```", "",
    "```html", '<div class="bg-surface border border-border rounded-md p-4 text-text">…</div>', "```", ""];
  for (const [title, match] of GROUPS) {
    const rows = semantic.filter(([n]) => match(n));
    if (!rows.length) continue;
    out.push(`## ${title}`, "", "| Token | CSS variable | Light | Dark | Use for | Avoid |", "|---|---|---|---|---|---|");
    for (const [n, t] of rows) {
      out.push(`| ${n} | \`${t.cssVar}\` | \`${cell(t.light)}\` | \`${cell(t.dark)}\` | ${cell(t.usage ?? t.description)} | ${cell(t.avoid)} |`);
    }
    out.push("");
  }
  out.push("## Icons", "",
    "Material Symbols Outlined, served from the vendored sprite. Decorative icons get `aria-hidden=\"true\"`; meaningful ones get `role=\"img\"` and `aria-label`.", "",
    "```html", '<svg class="at-icon" width="20" height="20" aria-hidden="true" focusable="false"><use href="/adtrue-ui/icons/sprite.svg#at-icon-search"/></svg>', "```", "",
    "```tsx", 'import { Icon } from "@adtrue/icons";', '<Icon name="search" label="Search" />', "```", "",
    `Available names: ${input.icons.map((i) => `\`${i}\``).join(", ")}.`, "");
  const primitives = entries.filter(([, t]) => t.tier === "primitive");
  out.push("## Primitive scales (do not use directly)", "",
    "These exist only to define semantic tokens. They are not emitted as CSS variables; using them is AT-COLOR-03.", "",
    primitives.map(([n, t]) => `\`${n}\` ${t.light}`).join(" · "), "");
  return out.join("\n");
}

function llmsTxt(input: AiInput): string {
  return [
    header(input.version),
    "# AdTRUE UI Foundation",
    "",
    "> The single UI standard for AdTRUE products (Next.js and server-rendered: Drupal 7, Go html/template, CodeIgniter/Laravel). Enterprise and restrained: no colorful blocks, no gradients except the logo, brand purple only for primary actions. Done means `adtrue-ui check` reports zero errors.",
    "",
    "## Start here",
    "",
    "1. [Rules](./rules.md): normative MUST / MUST NOT rules with IDs, plus the visual direction.",
    "2. [Tokens](./tokens.md): every semantic token with light/dark values and when to use it; icons.",
    "3. [Decision tree](./decision-tree.md): which component fits the job.",
    "4. JavaScript: load `adtrue.js` and follow the init/destroy rules in [rules.md](./rules.md) (section JavaScript). React / Next.js: use `@adtrue/react` instead (section React / Next.js in rules.md); every `components/<name>.md` has its React code and props.",
    "5. [Components (JSON)](./components.json): every class, modifier, element, state and required ARIA; then open `components/<name>.md` for the component you use.",
    "6. [Tokens (JSON)](./tokens.json): token data, machine-readable.",
    "",
    "Page patterns, stack recipes and full example screens are added in a later milestone.",
    "",
    "## Files",
    "",
    "- [rules.md](./rules.md)",
    "- [tokens.md](./tokens.md)",
    "- [tokens.json](./tokens.json)",
    "- [components.json](./components.json)",
    "- [decision-tree.md](./decision-tree.md)",
    "- components/<name>.md: one file per component",
    "- [llms-full.txt](./llms-full.txt): everything above in one file",
    "",
    "## Verify",
    "",
    "Run the checker on the files you changed and fix every finding (the rule ID points into rules.md):",
    "",
    "```sh",
    "pnpm exec adtrue-ui check <path> --format json",
    "# or, with npm: npx --no-install adtrue-ui check <path> --format json",
    "```",
    "",
    "`adtrue-ui` comes from the `@adtrue/lint` tarball of the AdTRUE UI release. It is not on the public npm registry: never let `npx` download a package named `adtrue-ui`.",
    "",
    "Done = zero errors.",
    "",
  ].join("\n");
}

function tokensJson(input: AiInput) {
  const pick = (primitive: boolean) =>
    Object.fromEntries(Object.entries(input.tokens).filter(([, t]) => (t.tier === "primitive") === primitive));
  return {
    $meta: { generated: `tools/ai-gen; do not edit; version ${input.version}`, version: input.version },
    tokens: pick(false),
    primitives: pick(true),
  };
}

/** Build the ai/ file set (path -> content). Deterministic: no timestamps. */
export function generateAi(input: AiInput): Record<string, string> {
  const llms = llmsTxt(input);
  const rules = rulesMd(input);
  const tokens = tokensMd(input);
  const strip = (s: string) => s.split("\n").slice(1).join("\n");
  const comps = Object.fromEntries(
    input.components.map((c) => [`components/${c.name}.md`, componentMd(c, input.examples[c.name] ?? {}, input.version, input.react[c.name])]),
  );
  const tree = [header(input.version), readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "templates", "decision-tree.md"), "utf8").trim(), ""].join("\n");
  return {
    ...comps,
    "components.json": JSON.stringify(componentsJson(input), null, 2) + "\n",
    "decision-tree.md": tree,
    "llms.txt": llms,
    "rules.md": rules,
    "tokens.md": tokens,
    "tokens.json": JSON.stringify(tokensJson(input), null, 2) + "\n",
    "llms-full.txt": [header(input.version), strip(llms), strip(rules), strip(tokens), strip(tree), ...Object.values(comps).map(strip)].join("\n"),
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
  const files = generateAi(loadInputs(repo));
  mkdirSync(join(repo, "ai", "components"), { recursive: true });
  for (const [name, body] of Object.entries(files)) writeFileSync(join(repo, "ai", name), body);
  console.log(`ai/: ${Object.keys(files).join(", ")}`);
}
