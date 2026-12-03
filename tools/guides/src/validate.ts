import { KIND_DIR, REQUIRED, type Guide } from "./types";

/** Cross-checks guides: vi/en parity, required sections, components, related links, example placement. */
export function validateGuides(guides: Guide[], componentNames: string[]): string[] {
  const errors: string[] = [];
  const known = new Set(guides.map((g) => `${g.meta.kind}/${g.meta.id}`));
  const components = new Set(componentNames);
  for (const g of guides) {
    const { meta } = g;
    const id = meta.id;
    const [kindDir, folder] = g.dir.split("/");
    if (folder !== id) errors.push(`${g.dir}: meta.id "${id}" does not match the folder`);
    if (KIND_DIR[meta.kind] !== kindDir) errors.push(`${g.dir}: meta.kind "${meta.kind}" does not match the folder`);
    const vk = g.vi.map((s) => s.key).join(",");
    const ek = g.en.map((s) => s.key).join(",");
    if (vk !== ek) errors.push(`${id}: vi and en sections differ (${vk} vs ${ek})`);
    else {
      g.vi.forEach((s, i) => {
        if (s.examples.join(",") !== g.en[i].examples.join(",")) errors.push(`${id}: section ${s.key}: vi and en examples differ`);
      });
    }
    for (const key of REQUIRED[meta.kind] ?? []) {
      if (!g.vi.some((s) => s.key === key) || !g.en.some((s) => s.key === key)) errors.push(`${id}: missing section "${key}" (${meta.kind})`);
    }
    for (const c of meta.components) if (!components.has(c)) errors.push(`${id}: unknown component "${c}"`);
    for (const r of meta.related) if (!known.has(r)) errors.push(`${id}: unknown related "${r}"`);
    const placed = new Set([...g.vi, ...g.en].flatMap((s) => s.examples));
    const declared = new Set(meta.examples.map((e) => e.id));
    for (const e of meta.examples) {
      if (!placed.has(e.id)) errors.push(`${id}: example "${e.id}" is never placed`);
      if (e.kind === "dont" && !e.why) errors.push(`${id}: example "${e.id}" is a dont without why`);
      if (e.kind !== "dont" && e.breaks) errors.push(`${id}: example "${e.id}" has breaks but is not a dont`);
    }
    for (const p of placed) if (!declared.has(p)) errors.push(`${id}: example "${p}" is placed but not in meta`);
  }
  return errors;
}
