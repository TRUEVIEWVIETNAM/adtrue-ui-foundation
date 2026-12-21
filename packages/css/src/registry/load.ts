import { stateMarkupOk } from "./states";
import postcss from "postcss";
import type { ComponentMeta } from "./types";

/** Utility classes shared by all components (not owned by one root). */
export const UTILITY_CLASSES = ["at-root", "at-icon", "at-sr-only", "at-icon-mask"];

/** Every valid AdTRUE class: roots, root--mod, root__el, extra classes and utilities. */
export function allClasses(components: ComponentMeta[]): Set<string> {
  const out = new Set(UTILITY_CLASSES);
  for (const c of components) {
    out.add(c.root);
    for (const m of c.modifiers) out.add(`${c.root}--${m}`);
    for (const e of c.elements) out.add(`${c.root}__${e}`);
    for (const x of c.extraClasses ?? []) out.add(x);
  }
  return out;
}

/** Class names that appear in any selector of a stylesheet. */
export function cssClassNames(css: string): Set<string> {
  const out = new Set<string>();
  postcss.parse(css).walkRules((rule) => {
    for (const m of rule.selector.matchAll(/\.([\w-]+)/g)) out.add(m[1]);
  });
  return out;
}

/** True when the element has every required attribute ("a|b" = at least one of) and none of the forbidden ones. */
export function satisfies(el: Element, requires: string[], forbids: string[] = []): boolean {
  return requires.every((req) => req.split("|").some((attr) => el.hasAttribute(attr))) && !forbids.some((attr) => el.hasAttribute(attr));
}

/** Cross-checks meta against the bundled CSS and the example files. Returns human-readable errors. */
export function validateRegistry(
  components: ComponentMeta[],
  cssText: string,
  readExample: (component: string, file: string) => string,
): string[] {
  const errors: string[] = [];
  const defined = cssClassNames(cssText);
  const known = allClasses(components);
  const seen = new Set<string>();
  for (const c of components) {
    if (seen.has(c.name)) errors.push(`duplicate component ${c.name}`);
    seen.add(c.name);
    const dep = c.deprecatedComponent;
    if (dep && (!dep.since || !dep.use.vi || !dep.use.en)) errors.push(`${c.name}: deprecatedComponent needs since and use in both languages`);
    for (const st of c.states) if (!stateMarkupOk(st)) errors.push(`${c.name}: state ${st.attr} is not valid markup for ${st.id}`);
    for (const cls of allClasses([c])) {
      if (!UTILITY_CLASSES.includes(cls) && !defined.has(cls)) errors.push(`${c.name}: .${cls} is not defined in CSS`);
    }
    for (const ex of c.examples) {
      let html: string;
      try {
        html = readExample(c.name, ex.file);
      } catch {
        errors.push(`${c.name}: example ${ex.file} missing`);
        continue;
      }
      for (const m of html.matchAll(/class="([^"]*)"/g)) {
        for (const cls of m[1].split(/\s+/).filter((x) => x.startsWith("at-"))) {
          if (!known.has(cls)) errors.push(`${c.name}/${ex.file}: unknown class ${cls}`);
        }
      }
    }
  }
  return errors;
}
