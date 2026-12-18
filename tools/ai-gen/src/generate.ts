import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readdirSync } from "node:fs";
import { CATALOG, COMPONENT_GROUPS, type CatalogRow, GROUP_RECOMMENDED, GROUP_REQUIRED, STATE_SPECS, components as cssComponents, refNames, stateDebt, type ComponentMeta } from "@adtrue/css/registry";
import { rules as lintRules, type Rule } from "@adtrue/lint";
import { EXAMPLE_MARKER, KIND_DIR, SECTIONS, loadAllGuides, type Guide } from "@adtrue/guides";
import type { TokenJson } from "@adtrue/tokens";
import { readReactApi, type ReactComponentApi } from "./react-props";
import { releaseUrl, tarballName, type PackageDir } from "../../release/assets";
import { screens as demoScreens, type Screen } from "../../../apps/demo-html/screens";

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
  /** Demo screens (apps/demo-html/screens.ts). */
  screens: Screen[];
  /** pattern id -> template markdown (tools/ai-gen/templates/patterns). */
  patterns: Record<string, string>;
  /** Copies for ai/examples: relative path under examples/ -> content. */
  exampleFiles: Record<string, string>;
  /** stack -> recipe markdown (tools/ai-gen/templates/recipes/*.md). */
  recipes: Record<string, string>;
  /** Drupal 7 sample files shipped as ai/recipes/drupal7/* (copied unchanged). */
  drupal7: Record<string, string>;
  /** packages/lint/src/migrate-map.json (legacy class -> AdTRUE UI). */
  migrateMap: Record<string, unknown>;
  /** Design language guides (guides/): Foundations Principles…Content, UI patterns, Scenarios. */
  guides?: Guide[];
  /** Helpers some React examples import ("../_shared/<name>"): name -> source (packages/react/examples/_shared). */
  reactShared?: Record<string, string>;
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
        return [c.name, Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith(".html")).sort().map((f) => [f, readFileSync(join(dir, f), "utf8")]))];
      }),
    ),
    react: loadReact(join(repo, "packages", "react")),
    reactShared: Object.fromEntries(
      readdirSync(join(repo, "packages", "react", "examples", "_shared")).sort().map((f) => [f.replace(/\.tsx$/, ""), readFileSync(join(repo, "packages", "react", "examples", "_shared", f), "utf8")]),
    ),
    screens: demoScreens,
    patterns: Object.fromEntries(
      readdirSync(join(repo, "tools", "ai-gen", "templates", "patterns"))
        .sort()
        .map((f) => [f.replace(/\.md$/, ""), readFileSync(join(repo, "tools", "ai-gen", "templates", "patterns", f), "utf8")]),
    ),
    exampleFiles: loadExamples(repo),
    recipes: Object.fromEntries(
      readdirSync(join(repo, "tools", "ai-gen", "templates", "recipes"))
        .filter((f) => f.endsWith(".md"))
        .sort()
        .map((f) => [f.replace(/\.md$/, ""), withGoAssets(readFileSync(join(repo, "tools", "ai-gen", "templates", "recipes", f), "utf8"), repo)]),
    ),
    drupal7: Object.fromEntries(
      readdirSync(join(repo, "tools", "ai-gen", "templates", "recipes", "drupal7"))
        .sort()
        .map((f) => [f, readFileSync(join(repo, "tools", "ai-gen", "templates", "recipes", "drupal7", f), "utf8")]),
    ),
    migrateMap: JSON.parse(readFileSync(join(repo, "packages", "lint", "src", "migrate-map.json"), "utf8")),
    guides: loadAllGuides(join(repo, "guides")),
  };
}

/** Fills {{GO_ASSETS}} with templates/recipes/go/assets.go, so the recipe shows the file the tests compile. */
function withGoAssets(md: string, repo: string): string {
  if (!md.includes("{{GO_ASSETS}}")) return md;
  const code = readFileSync(join(repo, "tools", "ai-gen", "templates", "recipes", "go", "assets.go"), "utf8").trim();
  // A function, not a string: "$`" / "$'" in the Go source would otherwise be read as replacement patterns.
  return md.replace("{{GO_ASSETS}}", () => code);
}

/** Full source of the demo screens: static HTML (+ assets) and the Next.js pages. */
function loadExamples(repo: string): Record<string, string> {
  const out: Record<string, string> = {};
  const add = (dir: string, prefix: string) => {
    for (const f of readdirSync(dir, { recursive: true }).map(String).sort()) {
      const p = join(dir, f);
      if (statSync(p).isFile()) out[`${prefix}/${f}`] = readFileSync(p, "utf8");
    }
  };
  add(join(repo, "apps", "demo-html", "screens"), "html");
  add(join(repo, "apps", "demo-next", "app", "screens"), "next");
  return out;
}

const EXAMPLES_README = [
  "# Example screens",
  "",
  "Complete pages built only from AdTRUE UI. Copy one as the skeleton of a new page, then change the content.",
  "",
  "- `html/<page>.html`: static HTML. Assets load from `../adtrue-ui/` (the dist next to the folder), so copy the dist as `adtrue-ui/` beside it, or change that prefix to where your project serves the dist.",
  "- `html/assets/`: placeholder images used by the media screen.",
  "- `next/<page>/page.tsx`: the same page in Next.js App Router with `@adtrue/react` (Server Components; interactive parts are the library's client components).",
  "- `next/_ui/`: the shared app shell and demo data used by every Next.js page.",
  "",
  "Both versions render the same DOM; a test compares them pixel by pixel.",
  "",
].join("\n");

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

function reactSection(c: ComponentMeta, r: AiInput["react"][string] | undefined, shared: Record<string, string> = {}): string[] {
  if (!r) return ["Not available in @adtrue/react; render the HTML above."];
  const fence = (code: string) => ["```tsx", code.trim(), "```"].join("\n");
  const out = [
    `Import from \`@adtrue/react\`: ${r.components.map((x) => `\`${x}\``).join(", ")}.`,
    r.client
      ? c.behavior
        ? `Client component (\`"use client"\`): it attaches the \`${c.behavior}\` behavior from @adtrue/js on mount and removes it on unmount. Use it from Server Components freely; only event-handler props need a client parent.`
        : "Client component (`\"use client\"`): it needs the browser (a ref or state), not an @adtrue/js behavior. Use it from Server Components freely; only event-handler props need a client parent."
      : "Server-safe: no hooks and no JavaScript; use it in React Server Components.",
    "",
    fence(r.examples["basic.tsx"] ?? ""),
  ];
  for (const ex of c.examples.filter((e) => e.file !== "basic.html" && e.file !== "longtext.html")) {
    const code = r.examples[ex.file.replace(/\.html$/, ".tsx")];
    if (code) out.push("", `### ${ex.title.en} (React)`, "", fence(code));
  }
  // Examples that import a docs helper ("../_shared/layout") get its source, so the code above is complete.
  const used = [...new Set(Object.values(r.examples).flatMap((code) => [...code.matchAll(/from "\.\.\/_shared\/([\w-]+)"/g)].map((m) => m[1])))];
  for (const name of used) {
    if (!shared[name]) continue;
    out.push("", `### Helper used by the examples above (\`_shared/${name}.tsx\`)`, "", "These are docs helpers, not part of @adtrue/react: copy the parts you need.", "", fence(shared[name]));
  }
  // The props table is for the component named after the folder (Pagination, not PaginationList), else the first export.
  const pascal = c.name.replace(/(^|-)(\w)/g, (_, __, ch: string) => ch.toUpperCase());
  const main = r.components.includes(pascal) ? pascal : r.components[0];
  const emitProps = (heading: string, props: ReactComponentApi["props"], ext: string[]) => {
    out.push("", heading, "");
    if (props.length) {
      out.push("| Prop | Type | Required | Description |", "|---|---|---|---|",
        ...props.map((p) => `| \`${p.name}\` | \`${cell(p.type)}\` | ${p.required ? "yes" : "no"} | ${cell(p.description)} |`));
    } else out.push("No own props.");
    if (ext.length) out.push("", `Also accepts: ${ext.map((e) => `\`${e}\``).join(", ")} (passed to the underlying element).`);
  };
  emitProps(`### Props of \`${main}\``, r.props, r.extends);
  for (const comp of r.companions ?? []) {
    emitProps(`### Props of \`${comp.name}\`${comp.client ? " (client component)" : ""}`, comp.props, comp.extends);
  }
  return out;
}

/** "core/action-icon" → Mantine's component name "ActionIcon". */
export const mantineName = (path: string) => path.split("/").pop()!.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("");
export const mantineUrl = (path: string) => `https://mantine.dev/${path}/`;

function componentMd(c: ComponentMeta, examples: Record<string, string>, version: string, react?: AiInput["react"][string], shared?: Record<string, string>): string {
  const fence = (html: string) => ["```html", html.trim(), "```"].join("\n");
  const dc = c.deprecatedComponent;
  const target = dc && cssComponents.find((x) => x.root === dc.map[c.root]);
  const deprecatedLines = dc
    ? [`Deprecated since ${dc.since}: use ${target ? `[${target.name}](./${target.name}.md)` : dc.map[c.root]} (${dc.use.en}). Existing markup still works; it leaves in a major version.`, "",
       "| Old class | New class |", "| --- | --- |", ...Object.entries(dc.map).map(([a, b]) => `| \`${a}\` | \`${b}\` |`), ""]
    : [];
  const out = [header(version), `# ${c.title.en}`, "", ...deprecatedLines, `Class root: \`${c.root}\` · group: ${c.group}${c.behavior ? ` · JS behavior: \`data-at-${c.behavior}\`` : ""}`, "",
    ...(c.mantine ? [`Visual reference: Mantine [${mantineName(c.mantine)}](${mantineUrl(c.mantine)}) (look only; build with the AdTRUE classes on this page, never Mantine's).`, ""] : []),
    ...(equivalents(c) ? [`Equivalents: ${equivalents(c)}. See [Coverage](../foundations/coverage.md).`, ""] : []),
    "## Purpose", "", c.summary.en, "",
    "## Use when", "", ...c.use.en.map((u) => `- ${u}`), "",
    "## Do not use when", "", ...c.avoid.en.map((u) => `- ${u}`), "",
    "## HTML", "", fence(examples["basic.html"] ?? "")];
  for (const ex of c.examples.filter((e) => e.file !== "basic.html" && e.file !== "longtext.html")) {
    out.push("", `### ${ex.title.en}`, "", fence(examples[ex.file] ?? ""));
  }
  out.push("", "## React", "", ...reactSection(c, react, shared), "",
    "## Variants", "",
    `- Modifiers: ${c.modifiers.length ? c.modifiers.map((m) => `\`${c.root}--${m}\``).join(", ") : "none"}`,
    ...(c.deprecated ?? []).map((d) => `- Deprecated: \`${c.root}--${d.modifier}\` since ${d.since}, kept for existing markup; ${d.use.en}.`),
    `- Elements: ${c.elements.length ? c.elements.map((e) => `\`${c.root}__${e}\``).join(", ") : "none"}`,
    ...(c.extraClasses?.length ? [`- Also: ${c.extraClasses.map((x) => `\`${x}\``).join(", ")}`] : []),
    ...(c.freeElements?.length ? [`- May sit outside \`${c.root}\`: ${c.freeElements.map((e) => `\`${c.root}__${e}\``).join(", ")}`] : []),
    "",
    "## States", "",
    ...(c.states.length ? c.states.map((st) => `- **${st.id}**: \`${st.attr}\`${st.values ? ` = ${st.values.map((v) => `\`${v}\``).join(" / ")}` : ""}: ${st.meaning}`) : ["- No special states."]),
    ...(stateDebt(c).missing.length ? ["", `Missing states: ${stateDebt(c).missing.join(", ")} (do not draw them yourself; report the gap). See [States](../foundations/states.md).`] : []),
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
          missingStates: stateDebt(c).missing,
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
                companions: input.react[c.name].companions ?? [],
              }
            : null,
        },
      ]),
    ),
  };
}

const header = (v: string) => `<!-- generated by tools/ai-gen; do not edit; version ${v} -->`;
/** Adds the generated header; files with YAML front matter keep it first (skills, Cursor rules, patterns). */
function withHeader(body: string, v: string): string {
  const m = /^---\n[\s\S]*?\n---\n/.exec(body);
  return m ? `${m[0]}${header(v)}\n${body.slice(m[0].length)}` : `${header(v)}\n${body}`;
}

/** The ten rules the starter kit (ai/consumer) repeats: the ones AI breaks most often. */
export const TOP_RULES = ["AT-COLOR-01", "AT-COLOR-03", "AT-SPACE-01", "AT-TYPE-01", "AT-RADIUS-01", "AT-STYLE-01", "AT-FONT-01", "AT-CLASS-01", "AT-ARIA-01", "AT-NEST-01"] as const;

const CONSUMER = [
  ["AGENTS.md", "consumer/AGENTS.md"],
  ["SKILL.md", "consumer/skills/adtrue-ui/SKILL.md"],
  ["adtrue-ui.mdc", "consumer/cursor/adtrue-ui.mdc"],
] as const;

function consumerFiles(input: AiInput): Record<string, string> {
  const top = TOP_RULES.map((id) => {
    const r = input.rules.find((x) => x.id === id);
    if (!r) throw new Error(`TOP_RULES: unknown rule ${id}`);
    return `- **${r.id}** ${r.title}.`;
  }).join("\n");
  const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "templates", "consumer");
  return Object.fromEntries(CONSUMER.map(([src, out]) => [out, withHeader(readFileSync(join(dir, src), "utf8").replace("{{TOP_RULES}}", top).trim() + "\n", input.version)]));
}
const cell = (s = "") => s.replace(/\|/g, "\\|").replace(/\n/g, " ");

const GROUPS: [string, (n: string) => boolean][] = [
  ["Color", (n) => n.startsWith("color-")],
  ["Typography", (n) => n.startsWith("font-") || n.startsWith("line-height-")],
  ["Spacing", (n) => n.startsWith("space-")],
  ["Size (controls, checks, avatars, icons)", (n) => n.startsWith("size-")],
  ["Radius", (n) => n.startsWith("radius-")],
  ["Shadow", (n) => n.startsWith("shadow-")],
  ["Motion", (n) => n.startsWith("duration-") || n.startsWith("easing-")],
  ["Breakpoints", (n) => n.startsWith("breakpoint-")],
  ["Z-index", (n) => n.startsWith("z-")],
  ["Pattern (masks)", (n) => n.startsWith("pattern-")],
];

const VISUAL_DIRECTION = [
  "The look combines the spacing scale of Mantine UI (https://mantine.dev) with Enterprise craft inspired by Stripe Sail & Shopify Polaris: 36px controls, 8px radius, calm spacing, light tinted variants with crisp borders, and a cool-slate contact shadow. Use Mantine only as a visual scale reference; build with AdTRUE UI classes and components, never Mantine's.",
  "Light fills are allowed: `color-<c>-light` with `color-<c>-light-text` for badges, alerts, notifications, chips, secondary buttons and theme icons. Page and card backgrounds MUST NOT be tinted; they stay `color-bg` / `color-surface`.",
  "Filled color (`color-<c>-filled` with `color-<c>-on-filled`) is only for the primary action, the selected item, and badges / indicators / theme icons that must stand out (an error badge, a notification count). Alerts, notifications and chips MUST NOT use the filled variant.",
  "Brand purple MUST NOT cover large areas; filled primary is for the main action of a view (at most one), the selected nav item, links and focus.",
  "Shadows: standalone cards, stat strips and tables rest on a hairline contact shadow (`shadow-xs`) with 1px `color-border`; add `at-card--flat` (`<Card flat>`) when embedding flat, or `at-card--shadow` (`shadow-sm`) to lift above neighbours; composers stay flat at rest; default and filled buttons use `shadow-control` / `shadow-control-filled`; text/select inputs use `shadow-focus` / `shadow-focus-danger` on focus; the checked segmented item and slider thumb use `shadow-xs`; input dropdowns use `shadow-sm`; menus, popovers, hover cards and tooltips use `shadow-md`; toasts `shadow-lg`; dialogs and drawers `shadow-xl`. Other elements MUST NOT have shadows.",
  "Gradients MUST NOT be used anywhere except the AdTRUE logo.",
  "The navy sidebar color (`color-sidebar-bg`) MUST NOT be used outside the app sidebar and the sign-in brand panel.",
  "Montserrat or any other font MUST NOT be used for UI text; the logo is an image.",
  "Transitions and animations MUST NOT use hard-coded durations; use `var(--at-duration-*)`, which drops to 0ms under `prefers-reduced-motion: reduce`.",
];

const REACT_RULES = [
  "## React / Next.js", "",
  "`@adtrue/react` renders exactly the HTML in each component file and reuses `@adtrue/js` for behavior. Setup, config and a page shell: [recipes/nextjs-app-router.md](./recipes/nextjs-app-router.md) (with Tailwind: [recipes/nextjs-tailwind-v4.md](./recipes/nextjs-tailwind-v4.md)).", "",
  "- Load `adtrue-reset.css` then `adtrue.min.css` with `<link>` tags in the root layout. MUST NOT add the `adtrue.js` script tag: React components load @adtrue/js themselves.",
  "- MUST NOT call `AdtrueUI.init` / `AdtrueUI.destroy` (or `init`/`destroy` from @adtrue/js) in React code; client components attach and detach their behavior on mount and unmount.",
  "- Static components (no `\"use client\"`, see `react.client` in components.json) MUST stay usable in Server Components.",
  "- Next.js MUST set `experimental.optimizePackageImports` to include `@adtrue/react`, otherwise every page ships every client component and @adtrue/js.",
  "- When the dist is not served at `/adtrue-ui` (for example under a Next.js `basePath`), set the build-time env `ADTRUE_UI_BASE` to its URL; the recipe shows the next.config line. Icons follow it; an `<Icon sprite>` prop overrides one icon.",
  "- Icons drawn by `@adtrue/js` (tag remove, calendar toggle, toast, upload) find the sprite from an icon already on the page, else from the `adtrue.js` script URL. With a bundler under a sub path and no icon on the page, set `<html data-at-sprite=\"{base}/icons/sprite.svg\">`.",
  "- Controlled props: pickers, tabs, dialogs and menus take `value`/`onValueChange` or `open`/`onOpenChange`; the parent's value wins after every user change.",
  "- Prefer the component's own props and parts over adding `className`; `className` is merged onto the root and must still use only registry classes (AT-CLASS-01).",
];

/** F3: the AdTRUE UI identity replaces the AdTRUE Platform palette of 10/2026; old Hub / Platform names -> tokens. */
const BRAND_IDENTITY = [
  "## Brand identity",
  "",
  "The AdTRUE UI identity (font Inter, primary `#5b3cc4`) replaces the AdTRUE Platform palette of 10/2026 (`adtrue_ssp`: font Montserrat, brand purple `#6941d9`). Approved by the PO on 2026-11-30 and agreed with the Platform team. Montserrat stays only inside the logo image. Products that still use the Platform palette (Platform, ATT MCP Hub) move to the tokens below.",
  "",
  "| Platform / Hub (Tailwind) | AdTRUE UI token |",
  "|---|---|",
  "| `--font-sans` (Montserrat) | `--at-font-sans` |",
  "| `brand-600` (`#6941d9`) | `--at-color-primary` |",
  "| `brand-700` (hover) | `--at-color-primary-hover` |",
  "| `brand-50`, `brand-100` (tinted backgrounds) | `--at-color-primary-light` |",
  "| `brand-700` as text on a tinted background | `--at-color-primary-light-text` |",
  "| `navy` (sidebar) | `--at-color-sidebar-bg` |",
  "| `gray-25`, `gray-50` (page background) | `--at-color-bg` |",
  "| `white` (cards, panels) | `--at-color-surface` |",
  "| `gray-200` (borders) | `--at-color-border` |",
  "| `gray-300` (input borders) | `--at-color-border-input` |",
  "| `gray-800`, `gray-900` (text) | `--at-color-text` |",
  "| `gray-500`, `gray-400` (secondary text) | `--at-color-text-muted` |",
  "| `success-50`, `warning-50`, `error-50` | `--at-color-{success,warning,danger}-light` |",
  "| `success-600`, `warning-500`, `error-600` (buttons, dots) | `--at-color-{success,warning,danger}-filled` |",
  "| `success-700`, `warning-700`, `error-700` (text) | `--at-color-{success,warning,danger}-light-text` |",
  "| `adtrue-*` (the six logo colours) | not used in the UI (AT-COLOR-04) |",
];

/** F7: what a version number promises. */
const VERSIONING = [
  "## Versioning",
  "",
  "Every `@adtrue/*` package, the dist zip and `@adtrue/ui` share one version number.",
  "",
  "- **patch** (1.3.0 → 1.3.1): bug fixes only.",
  "- **minor** (1.3 → 1.4): new components, tokens, props and rules; visible values (colours, sizes) may be tuned. No class, token, prop or rule ID is renamed or removed.",
  "- **Rename:** the old name keeps working for at least one minor release, and `adtrue-ui check` reports it with the new name.",
  "- **Removal:** only in a major release (2.0).",
  "- **Release notes:** a minor release that tunes visible values has a \"Visual changes\" section; a major release has a \"Breaking\" section.",
];

function rulesMd(input: AiInput): string {
  const out = [header(input.version), "# AdTRUE UI rules", "",
    "Normative rules. MUST / MUST NOT are requirements; SHOULD is a strong default. Rule IDs match the `adtrue-ui check` output.", "",
    ...BRAND_IDENTITY, ""];
  const categories = [...new Set(input.rules.map((r) => r.category))];
  for (const cat of categories) {
    out.push(`## ${cat[0].toUpperCase()}${cat.slice(1)}`, "");
    for (const r of input.rules.filter((x) => x.category === cat)) {
      const lang = r.exampleFile?.endsWith(".tsx") ? "tsx" : r.exampleFile?.endsWith(".html") ? "html" : "css";
      out.push(`### ${r.id}: ${r.title}`, "", `**Level:** ${r.level}`, "", r.statement, "", `*Why:* ${r.rationale}`, "",
        "Bad:", "", "```" + lang, r.bad, "```", "", "Good:", "", "```" + lang, r.good, "```", "", `**Fix:** ${r.fix}`, "");
    }
  }
  out.push(...VERSIONING, "");
  out.push("## JavaScript (optional behaviors)", "",
    "Everything static works without JavaScript. Interactive components (menus, dialogs, tabs, pickers, table sort…) get their full behavior from `adtrue.js`, which ships in the dist next to `adtrue.css`.", "",
    "```html", '<link rel="stylesheet" href="/adtrue-ui/adtrue.min.css">', '<script src="/adtrue-ui/adtrue.js" defer></script>', "```", "",
    "- `adtrue.js` initialises the whole document on DOMContentLoaded. Elements opt in through their `data-at-<behavior>` attribute (listed per component in components.json).",
    "- Put `data-at-manual` on `<html>` to skip auto-init and call `AdtrueUI.init()` yourself.",
    "- After inserting markup (AJAX, client rendering) call `AdtrueUI.init(container)`; before removing or replacing markup call `AdtrueUI.destroy(container)`. Both are idempotent.",
    "- Toasts from code: `AdtrueUI.toast({ message, status: \"success\" | \"warning\" | \"danger\" | \"info\", action?, duration? })`.",
    "- Confirm from code: `if (await AdtrueUI.confirm({ title, text?, danger?, ok?, cancel? })) { … }` builds an `at-confirm` dialog, opens it modal, keeps focus inside and returns it afterwards; resolves `true` for OK, `false` for Cancel or Esc. `danger: true` makes OK a danger button and puts the first focus on Cancel. Use it instead of `window.confirm()` (Drupal `Drupal.behaviors`, jQuery handlers); React has `<Confirm>`.",
    "- The `hidden` attribute always hides an element, whatever component class it has (`[hidden] { display: none !important }` ships in adtrue.css). Toggle `hidden` instead of inline `display`.",
    "- Light / dark: put the color scheme toggle (`details.at-menu.at-scheme` with `data-at-scheme`, see components/color-scheme.md; React `<ColorSchemeToggle />`) in the topbar right before the account menu, and load `<script src=\"/adtrue-ui/adtrue-scheme.js\"></script>` in `<head>` without `defer` on every page (React: `<ColorSchemeScript />`) so the stored choice applies before the first paint. The choice (`light` | `dark` | `system`) lives in localStorage and the `at-color-scheme` cookie; a server may render `data-theme` on `<html>` from that cookie. From code: `AdtrueUI.setColorScheme(\"dark\")`, `AdtrueUI.getColorScheme()`. Never toggle `data-theme` by hand.",
    "- Charts: AdTRUE UI ships Chart.js 4 with its theme. Without a bundler load `adtrue-chart.js` next to `adtrue.js` and call `AdtrueChart.create(canvas, config)` (the canvas inside `at-chart__canvas`); with a bundler install `chart.js` and use `createChart(Chart, canvas, config)` from `@adtrue/js/chart`. Colours, font, numbers and light / dark follow the tokens, and the look is built in (options you set win). Status data: `atColor: \"danger\"` (or `\"success\" | \"warning\" | \"info\"`) on the dataset and `at-chart-status-*` in the legend, never series colours. Time axis: `type: \"time\"` works without a date library. Colours for other code: `AdtrueChart.color(name)`, `AdtrueChart.alpha(color, a)`. Never load another chart library or Chart.js from a CDN (AT-FONT-01).",
    "- Open / close events: dialogs, drawers, menus and popovers fire `at:openchange` with `detail.open`. When a dialog opens, `detail.trigger` is the element that opened it (the button with `data-at-dialog-open`, like Bootstrap's `relatedTarget`; `null` when opened from code): use it to fill the record name or the form action from one shared dialog.",
    "",
    "```js",
    "document.getElementById(\"confirm-delete\").addEventListener(\"at:openchange\", (e) => {",
    "  if (!e.detail.open || !e.detail.trigger) return;",
    "  const { name, action } = e.detail.trigger.dataset; // <button data-at-dialog-open=\"confirm-delete\" data-name=\"LED 01\" data-action=\"/screens/12/delete\">",
    "  e.currentTarget.querySelector(\"[data-name]\").textContent = name;",
    "  e.currentTarget.querySelector(\"form\").action = action;",
    "});",
    "```",
    "",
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
    "The approved direction is Mantine-inspired (https://mantine.dev) with AdTRUE colors. These cannot all be linted; follow them anyway.", "",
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
    "Tabler Icons (outline, stroke 1.5, MIT). The vendored sprite holds only the icons the system itself uses (components, examples, demo screens); `#at-icon-<name>` works only for the names listed below (AT-ICON-01). Decorative icons get `aria-hidden=\"true\"`; meaningful ones get `role=\"img\"` and `aria-label`.", "",
    "Any other icon: the project adds the Tabler icons it needs itself, in the way that suits its stack. Never another icon set or a CDN, and give the svg the class `at-icon` so it takes the AdTRUE size, colour and 1.5 stroke.", "",
    "- Next.js / React: `pnpm add @tabler/icons-react`, then `import { IconKey } from \"@tabler/icons-react\"` and `<IconKey className=\"at-icon\" size={20} stroke={1.5} aria-hidden />` (the bundler keeps only the icons you import).",
    "- Server-rendered (Go, Drupal, Laravel, static HTML): add `@tabler/icons` as a dev dependency and copy the outline SVG files you need (`@tabler/icons/icons/outline/<name>.svg` inside the package) unchanged into the project's static files, then inline them with `class=\"at-icon\"`, `aria-hidden=\"true\"` and the size. `.at-icon` sets `stroke-width: 1.5`, which overrides the files' `stroke-width=\"2\"`, so no editing is needed. The Go recipe's `atIcon` does this for files in `web/static/icons/`. The checker does not check these.",
    "- A project sprite: with `@tabler/icons` installed, `adtrue-ui icons build --names a,b | --scan <paths> --out web/static/project-icons.svg` writes `#at-icon-<name>` symbols at stroke 1.5 (`--scan` collects `#at-icon-…` references and the Tabler names `check --migrate` gives for legacy icons). Never name it `sprite.svg`; load it after the AdTRUE sprite. AT-ICON-01 checks only references to `sprite.svg`.",
    "```html", '<svg class="at-icon" width="20" height="20" aria-hidden="true" focusable="false"><use href="/adtrue-ui/icons/sprite.svg#at-icon-search"/></svg>', "```", "",
    "```tsx", 'import { Icon } from "@adtrue/icons";', '<Icon name="search" label="Search" />', "```", "",
    "Where an `<svg>` cannot go (labels whose markup a CMS filters, `::before` icons), load `adtrue-icons.css` (a separate file, not in `adtrue.css`): every sprite icon as `--at-icon-<name>` (a data URI); `.at-icon-mask` (in `adtrue.css`) paints `var(--at-icon)` in `currentColor` at `--at-icon-size` (default 20px). Keep the sprite wherever an `<svg>` can go.", "",
    "```html", '<link rel="stylesheet" href="/adtrue-ui/adtrue-icons.css">', '<span class="at-icon-mask" style="--at-icon: var(--at-icon-pencil)" aria-hidden="true"></span>', "```", "",
    `Available names: ${input.icons.map((i) => `\`${i}\``).join(", ")}.`, "");
  const primitives = entries.filter(([, t]) => t.tier === "primitive");
  out.push("## Primitive scales (do not use directly)", "",
    "These exist only to define semantic tokens. They are not emitted as CSS variables; using them is AT-COLOR-03.", "",
    primitives.map(([n, t]) => `\`${n}\` ${t.light}`).join(" · "), "");
  return out.join("\n");
}

/** "Ant Popconfirm · Carbon — · Mantine Anchor" from refs + mantine (spec 2026-12-17-missing-components-design.md §1.1). */
export function equivalents(c: ComponentMeta): string {
  const parts = [
    c.refs?.ant && `Ant ${refNames(c.refs.ant).join(" / ")}`,
    c.refs?.carbon && `Carbon ${refNames(c.refs.carbon).join(" / ")}`,
    c.refs?.polaris && `Polaris ${refNames(c.refs.polaris).join(" / ")}`,
    c.mantine && `Mantine ${mantineName(c.mantine)}`,
  ].filter(Boolean);
  if (c.refs?.own) parts.push(`AdTRUE only: ${c.refs.own.en}`);
  return parts.join(" · ");
}

/**
 * The Coverage intro and its llms.txt line: the batch sentence shows only while a row is still in a batch
 * (spec 2026-12-18-components-3e §3).
 */
export function coverageIntro(rows: readonly CatalogRow[]): { page: string; index: string } {
  const planned = rows.some((r) => /^3[a-e]$/.test(r.status));
  const base = "Every Ant Design and Carbon component and where it stands in AdTRUE UI. Before building something yourself, look it up here: `have` names the AdTRUE component to use;";
  return {
    page: planned ? BATCH_PAGE : `${base} \`dropped\` says why it is not built. Step 3 is complete: every row is \`have\` or \`dropped\`.`,
    index: `   [Coverage](./foundations/coverage.md): every Ant Design and Carbon component and the AdTRUE component to use${planned ? ", or the batch it is planned for" : ""}.`,
  };
}
const BATCH_PAGE = "Every Ant Design and Carbon component and where it stands in AdTRUE UI. Before building something yourself, look it up here: `have` names the AdTRUE component to use; `3a`–`3e` is planned (report the need, do not invent classes); `dropped` says why it is not planned.";

/** ai/foundations/coverage.md: the Ant Design / Carbon catalog (spec 2026-12-17-missing-components-design.md §1.2). */
function coverageMd(input: AiInput): string {
  const out = [header(input.version), "# Coverage", "",
    coverageIntro(CATALOG).page, "",
    "| Component | Source | Status | AdTRUE / reason |", "|---|---|---|---|",
    ...CATALOG.map((r) => `| ${r.name} | ${r.source} | ${r.status} | ${r.adtrue ? `[${r.adtrue}](../components/${r.adtrue}.md)` : r.reason?.en ?? ""} |`),
    "",
    // Spec 2026-12-18-own-components-review-design.md §4.
    "## AdTRUE only", "", "Components with no Ant Design or Carbon equivalent, and why AdTRUE needs them.", "",
    "| Component | Reason |", "|---|---|",
    ...input.components.filter((c) => c.refs?.own).sort((a, b) => a.name.localeCompare(b.name)).map((c) => `| [${c.name}](../components/${c.name}.md) | ${c.refs!.own!.en} |`),
    "",
    "## Deprecated", "", "Kept for existing markup, replaced, and removed in a major version. Never use them in new work.", "",
    "| Component | Since | Use instead |", "|---|---|---|",
    ...input.components.filter((c) => c.deprecatedComponent).map((c) => {
      const to = input.components.find((x) => x.root === c.deprecatedComponent!.map[c.root]);
      return `| [${c.name}](../components/${c.name}.md) | ${c.deprecatedComponent!.since} | ${to ? `[${to.name}](../components/${to.name}.md)` : c.deprecatedComponent!.map[c.root]} |`;
    }),
    ""];
  return out.join("\n");
}

/** ai/foundations/states.md (spec 2026-12-16-state-framework-design.md). */
function statesMd(input: AiInput): string {
  const ids = (xs: string[]) => (xs.length ? xs.map((x) => `\`${x}\``).join(", ") : "none");
  const out = [header(input.version), "# States", "",
    "A state is an HTML / ARIA attribute, never a class (AT-STATE-01). Use exactly the markup below. When a component lacks a state you need, report the gap; do not draw the state yourself.", "",
    "## Vocabulary", "",
    "| id | Markup | Meaning | Visual rule |", "|---|---|---|---|",
    ...STATE_SPECS.map((s) => `| \`${s.id}\` | ${s.attrs.map((a) => `\`${a}${s.values ? `="${s.values[0]}"` : ""}\``).join(", ")} | ${s.meaning.en} | ${s.visual.en} |`),
    "", "Interaction states (`:hover`, `:focus-visible`, `:active`) are pseudo-classes and are not declared per component.", "",
    "## Required by group", "",
    "| Group | Required | Recommended |", "|---|---|---|",
    ...COMPONENT_GROUPS.map((g) => `| ${g.id} | ${ids(GROUP_REQUIRED[g.id])} | ${ids(GROUP_RECOMMENDED[g.id])} |`),
    "", "A component may add required states or exempt one with a reason (see `components/<name>.md`).", "",
    "## Missing today", ""];
  const missing = input.components.filter((c) => stateDebt(c).missing.length);
  out.push(...(missing.length ? missing.map((c) => `- [${c.name}](../components/${c.name}.md): ${stateDebt(c).missing.join(", ")}`) : ["- None."]), "");
  return out.join("\n");
}

function llmsTxt(input: AiInput): string {
  return [
    header(input.version),
    "# AdTRUE UI Foundation",
    "",
    `> Version: ${input.version}`,
    "",
    "> The single UI standard for AdTRUE products (Next.js and server-rendered: Drupal 7, Go html/template, CodeIgniter/Laravel). The look is inspired by Mantine UI (https://mantine.dev): soft corners, airy spacing, light tinted variants. Mantine is only the visual reference: build with AdTRUE UI classes and components, never Mantine's. No gradients except the logo; filled brand purple only for the main action and selected items. Done means `adtrue-ui check` reports zero errors.",
    "",
    "## Start here",
    "",
    "1. [Rules](./rules.md): normative MUST / MUST NOT rules with IDs, plus the visual direction.",
    "   [States](./foundations/states.md): the attribute for every state (disabled, readonly, invalid, loading, empty…) and which states each component still lacks.",
    coverageIntro(CATALOG).index,
    "2. [Tokens](./tokens.md): every semantic token with light/dark values and when to use it; icons.",
    "3. [Decision tree](./decision-tree.md): which component fits the job.",
    "4. JavaScript: load `adtrue.js` and follow the init/destroy rules in [rules.md](./rules.md) (section JavaScript). React / Next.js: use `@adtrue/react` instead (section React / Next.js in rules.md); every `components/<name>.md` has its React code and props.",
    "5. [Components (JSON)](./components.json): every class, modifier, element, state and required ARIA; then open `components/<name>.md` for the component you use.",
    "6. [Tokens (JSON)](./tokens.json): token data, machine-readable.",
    "",
    "## Design language (read before building a view the foundation does not cover)",
    "",
    "Why AdTRUE screens look and behave the way they do. When no component or screen fits, read Principles, then the closest UI pattern or scenario, and build only from existing classes.",
    "",
    ...(input.guides ?? []).map((g) => `- [${KIND_LABEL[g.meta.kind]}: ${g.meta.title}](./${guideFile(g)}): ${g.meta.summary.en}`),
    "",
    "## Build a page",
    "",
    "Pick the pattern for the page you are building and follow its structure; each links a complete example screen.",
    "",
    ...Object.keys(input.patterns).map((id) => `- [patterns/${id}.md](./patterns/${id}.md)`),
    "- [examples/README.md](./examples/README.md): full source of every demo screen (HTML and Next.js)",
    "",
    "## Recipes (set up your stack)",
    "",
    ...Object.keys(input.recipes).map((id) => `- [recipes/${id}.md](./recipes/${id}.md)`),
    ...Object.keys(input.drupal7).map((f) => `- [recipes/drupal7/${f}](./recipes/drupal7/${f}): Drupal 7 sample to copy into the theme`),
    "",
    "## Starter kit (copy into your project)",
    "",
    "`adtrue-ui init` copies these into a project so its AI follows AdTRUE UI (paths filled in for you):",
    "",
    "- [consumer/AGENTS.md](./consumer/AGENTS.md): block for the project's AGENTS.md (the ten rules broken most often)",
    "- [consumer/skills/adtrue-ui/SKILL.md](./consumer/skills/adtrue-ui/SKILL.md): Claude Code skill (read → build → check → fix until clean)",
    "- [consumer/cursor/adtrue-ui.mdc](./consumer/cursor/adtrue-ui.mdc): Cursor rule",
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
    "Run the checker on the files you changed and fix every finding (the rule ID points into rules.md). `--format json` prints an array of findings (`[]` when clean; `{ findings, progress }` with `--migrate`), each `{ file, line, column, ruleId, level, message, fix }`; the exit code is 1 when any finding is an error.",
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
    "## Upgrade",
    "",
    "Every release is on GitHub Releases (one tarball per `@adtrue/*` package and the dist zip); all packages share one version. It is not on the npm registry: never use `npm outdated` / `npm view` or install `@adtrue/*` from npm. At the project root:",
    "",
    "```sh",
    "pnpm exec adtrue-ui outdated   # installed vs latest + release notes; exit 1 = newer release exists (--format json)",
    "pnpm exec adtrue-ui upgrade    # every @adtrue/* package (or the dist folder) to one version; --to <version>",
    "# dist zip projects: node <dist folder>/bin/adtrue-ui.mjs outdated | upgrade",
    "```",
    "",
    "Then run the `init` and `check <path> --migrate` commands `upgrade` prints, and apply every breaking change in the release notes.",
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

/** Fill {{MAP_TABLE}} / {{MAP_PREFIXES}} in a recipe from migrate-map.json. */
function withMap(md: string, map: Record<string, unknown>): string {
  if (!md.includes("{{MAP_TABLE}}")) return md;
  const entries = map.entries as { from: string; kind: string; source: string; to: string | null; note: string }[];
  const prefixes = map.prefixes as { from: string; note: string }[];
  const rows = entries.map((e) => `| \`${e.from}\` | ${e.kind} | ${e.source} | ${e.to ? `\`${e.to}\`` : ""} | ${cell(e.note)} |`);
  const table = ["| from | kind | source | to | note |", "|---|---|---|---|---|", ...rows].join("\n");
  return md.replace("{{MAP_TABLE}}", table).replace("{{MAP_PREFIXES}}", prefixes.map((p) => `\`${p.from}*\` → ${p.note}`).join(" "));
}

/** Fills {{VERSION}} and {{RELEASE_URL:<package>}} (the GitHub Release asset of this version). */
function withRelease(md: string, version: string): string {
  return md.replaceAll("{{VERSION}}", version).replace(/\{\{RELEASE_URL:(\w+)\}\}/g, (_, p: string) => releaseUrl(version, tarballName(p as PackageDir, version)));
}

/** A pattern file: the template plus links to the demo screens that follow it. */
function patternMd(id: string, md: string, input: AiInput): string {
  const pages = input.screens.filter((s) => s.pattern === id).flatMap((s) => s.pages);
  const links = pages.map((p) => `- ${p.title.en}: [HTML](../examples/html/${p.file}) · [Next.js](../examples/next/${p.id}/page.tsx)`);
  return withHeader([md.trim(), "", "## Example", "", ...(links.length ? links : ["- (No demo screen yet.)"]), ""].join("\n"), input.version);
}

const KIND_LABEL = { foundation: "Foundation", "ui-pattern": "UI pattern", scenario: "Scenario" } as const;
const guideFile = (g: Guide) => `${KIND_DIR[g.meta.kind]}/${g.meta.id}.md`;

/** One guide as English Markdown for ai/: examples become html fences, docs links become ai/ file links. */
function guideMd(g: Guide, input: AiInput): string {
  const all = input.guides ?? [];
  const title = (name: string) => input.components.find((c) => c.name === name)?.title.en ?? name;
  const fence = (id: string) => {
    const ex = g.meta.examples.find((e) => e.id === id)!;
    const head = ex.kind === "dont" ? `<!-- DON'T: ${ex.why!.en} Breaks: ${ex.breaks?.length ? ex.breaks.join(", ") : "none"} -->` : ex.kind === "do" ? "<!-- DO -->" : `<!-- Example: ${ex.title.en} -->`;
    return ["```html", head, g.html[id].trim(), "```"].join("\n");
  };
  const body = g.en.flatMap((s) => [
    `## ${SECTIONS[s.key].en}`,
    "",
    s.body
      .replace(/\]\(\/([a-z-]+)\/([a-z0-9-]+)\/\)/g, "](../$1/$2.md)")
      // Overview pages (/ui-patterns/, /scenarios/) are listed in llms.txt.
      .replace(/\]\(\/(?:ui-patterns|scenarios|foundations)\/\)/g, "](../llms.txt)")
      .replace(EXAMPLE_MARKER, (_, id: string) => fence(id)),
    "",
  ]);
  const built = g.meta.components.length ? ["## Built from", "", ...g.meta.components.map((n) => `- [${title(n)}](../components/${n}.md)`), ""] : [];
  const related = g.meta.related.length
    ? ["## Related", "", ...g.meta.related.map((k) => all.find((x) => `${x.meta.kind}/${x.meta.id}` === k)!).map((r) => `- [${r.meta.title}](../${guideFile(r)}): ${r.meta.summary.en}`), ""]
    : [];
  return withHeader([`---\ncomponents: [${g.meta.components.join(", ")}]\n---`, `# ${KIND_LABEL[g.meta.kind]}: ${g.meta.title}`, "", `> ${g.meta.summary.en}`, "", ...body, ...built, ...related].join("\n").trim() + "\n", input.version);
}

/** Build the ai/ file set (path -> content). Deterministic: no timestamps. */
export function generateAi(input: AiInput): Record<string, string> {
  const llms = llmsTxt(input);
  const rules = rulesMd(input);
  const tokens = tokensMd(input);
  const strip = (s: string) => s.split("\n").slice(1).join("\n");
  const comps = Object.fromEntries(
    input.components.map((c) => [`components/${c.name}.md`, componentMd(c, input.examples[c.name] ?? {}, input.version, input.react[c.name], input.reactShared)]),
  );
  const patterns = Object.fromEntries(Object.entries(input.patterns).map(([id, md]) => [`patterns/${id}.md`, patternMd(id, md, input)]));
  const recipes = Object.fromEntries(Object.entries(input.recipes).map(([id, md]) => [`recipes/${id}.md`, [header(input.version), withRelease(withMap(md, input.migrateMap), input.version).trim(), ""].join("\n")]));
  const drupal = Object.fromEntries(Object.entries(input.drupal7).map(([f, body]) => [`recipes/drupal7/${f}`, body]));
  const examples = Object.fromEntries(Object.entries(input.exampleFiles).map(([p, body]) => [`examples/${p}`, body]));
  const guides = Object.fromEntries((input.guides ?? []).map((g) => [guideFile(g), guideMd(g, input)]));
  const tree = [header(input.version), readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "templates", "decision-tree.md"), "utf8").trim(), ""].join("\n");
  return {
    ...comps,
    ...guides,
    ...patterns,
    ...consumerFiles(input),
    ...recipes,
    ...drupal,
    ...examples,
    "recipes/migrate-map.json": JSON.stringify({ $meta: { generated: `tools/ai-gen; do not edit; version ${input.version}; source packages/lint/src/migrate-map.json`, version: input.version }, ...input.migrateMap }, null, 1) + "\n",
    "examples/README.md": [header(input.version), EXAMPLES_README].join("\n"),
    "components.json": JSON.stringify(componentsJson(input), null, 2) + "\n",
    "decision-tree.md": tree,
    "foundations/states.md": statesMd(input),
    "foundations/coverage.md": coverageMd(input),
    "llms.txt": llms,
    "rules.md": rules,
    "tokens.md": tokens,
    "tokens.json": JSON.stringify(tokensJson(input), null, 2) + "\n",
    "llms-full.txt": [header(input.version), strip(llms), strip(rules), strip(tokens), strip(tree), ...Object.values(guides).map(strip), ...Object.values(patterns).map(strip), ...Object.values(recipes).map(strip), ...Object.values(comps).map(strip)].join("\n"),
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
  const files = generateAi(loadInputs(repo));
  for (const [name, body] of Object.entries(files)) {
    mkdirSync(dirname(join(repo, "ai", name)), { recursive: true });
    writeFileSync(join(repo, "ai", name), body);
  }
  console.log(`ai/: ${Object.keys(files).join(", ")}`);
}
