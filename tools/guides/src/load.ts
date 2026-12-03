import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { parseGuideMarkdown } from "./parse";
import { KIND_DIR, KINDS, type Guide, type GuideMeta, type GuideOrder } from "./types";

/**
 * Reads every guide under root (guides/<kind dir>/<id>/{vi.md,en.md,examples/}) in GUIDE_ORDER order.
 * metas come from guides/index.ts (static imports); a folder without a meta, or not in the order, is an error.
 */
export function loadGuides(root: string, metas: GuideMeta[], order: GuideOrder, opts: { only?: string } = {}): Guide[] {
  const out: Guide[] = [];
  for (const kind of KINDS) {
    const kindDir = join(root, KIND_DIR[kind]);
    const folders = existsSync(kindDir) ? readdirSync(kindDir).filter((f) => statSync(join(kindDir, f)).isDirectory()) : [];
    for (const f of folders) {
      if (opts.only) continue;
      if (!order[kind].includes(f)) throw new Error(`${KIND_DIR[kind]}/${f} is not in GUIDE_ORDER`);
    }
    for (const id of order[kind]) {
      const dir = `${KIND_DIR[kind]}/${id}`;
      if (!folders.includes(id)) throw new Error(`${dir} is in GUIDE_ORDER but has no folder`);
      const meta = metas.find((m) => m.id === id && m.kind === kind) ?? metas.find((m) => m.id === id);
      if (!meta) throw new Error(`${dir} has no meta (add it to guides/index.ts)`);
      const abs = join(root, dir);
      const read = (f: string) => readFileSync(join(abs, f), "utf8");
      const html: Record<string, string> = {};
      for (const ex of meta.examples) {
        const p = join(abs, "examples", ex.file);
        if (!existsSync(p)) throw new Error(`${dir}: example file examples/${ex.file} is missing`);
        html[ex.id] = readFileSync(p, "utf8");
      }
      out.push({ meta, dir, vi: parseGuideMarkdown(read("vi.md"), "vi", `${dir}/vi.md`), en: parseGuideMarkdown(read("en.md"), "en", `${dir}/en.md`), html });
    }
  }
  return out;
}
