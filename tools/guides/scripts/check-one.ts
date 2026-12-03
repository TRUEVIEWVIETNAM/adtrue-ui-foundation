// Checks one guide on its own: pnpm exec tsx tools/guides/scripts/check-one.ts ui-pattern/forms
// Loads guides/<kind dir>/<id>/meta.ts, parses vi.md / en.md, validates structure and lints the examples.
// "related" may point at guides other writers have not finished yet: those are reported as notes, not errors.
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { components } from "@adtrue/css/registry";
import { KIND_DIR, lintGuideExamples, loadGuides, validateGuides, type GuideKind } from "../src/index";
import { GUIDES_ROOT } from "../src/all";
import { GUIDE_ORDER } from "../../../guides/order";

const [kind, id] = (process.argv[2] ?? "").split("/") as [GuideKind, string];
if (!KIND_DIR[kind] || !id) {
  console.error("usage: check-one.ts <foundation|ui-pattern|scenario>/<id>");
  process.exit(2);
}
const meta = (await import(pathToFileURL(join(GUIDES_ROOT, KIND_DIR[kind], id, "meta.ts")).href)).default;
const order = { foundation: [], "ui-pattern": [], scenario: [] } as Record<GuideKind, string[]>;
order[kind] = [id];
// Load only this guide: point loadGuides at a filtered view by temporarily ignoring sibling folders.
const guides = loadGuides(GUIDES_ROOT, [meta], order, { only: `${KIND_DIR[kind]}/${id}` });
const known = new Set(Object.entries(GUIDE_ORDER).flatMap(([k, ids]) => ids.map((i) => `${k}/${i}`)));
const problems = validateGuides(guides, components.map((c) => c.name)).filter((p) => !/unknown related "/.test(p) || !known.has(/unknown related "([^"]+)"/.exec(p)![1]));
const notes = validateGuides(guides, components.map((c) => c.name)).filter((p) => !problems.includes(p));
problems.push(...lintGuideExamples(guides));
for (const n of notes) console.log(`note: ${n} (planned guide, not written yet)`);
if (problems.length) {
  for (const p of problems) console.error(`error: ${p}`);
  process.exit(1);
}
console.log(`ok: ${kind}/${id} (${guides[0].meta.examples.length} examples)`);
