import { SECTIONS, type Lang, type ParsedSection, type SectionKey } from "./types";

export const EXAMPLE_MARKER = /<!--\s*example:\s*([a-z0-9-]+)\s*-->/g;

/** Splits vi.md / en.md into sections by their fixed level-2 titles; throws with file:line on anything else. */
export function parseGuideMarkdown(md: string, lang: Lang, file: string): ParsedSection[] {
  const byTitle = new Map(Object.entries(SECTIONS).map(([k, t]) => [t[lang], k as SectionKey]));
  const out: ParsedSection[] = [];
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  let body: string[] = [];
  const close = () => {
    if (!out.length) return;
    const text = body.join("\n").trim();
    out[out.length - 1].body = text;
    out[out.length - 1].examples = [...text.matchAll(EXAMPLE_MARKER)].map((m) => m[1]);
  };
  lines.forEach((line, i) => {
    const at = `${file}:${i + 1}`;
    if (/^#\s/.test(line)) throw new Error(`${at}: level-1 heading (the page title comes from meta.title)`);
    const h = /^##\s+(.+?)\s*$/.exec(line);
    if (h) {
      const key = byTitle.get(h[1]);
      if (!key) throw new Error(`${at}: unknown section "${h[1]}"`);
      if (out.some((s) => s.key === key)) throw new Error(`${at}: section "${h[1]}" repeated`);
      close();
      out.push({ key, body: "", examples: [] });
      body = [];
      return;
    }
    if (!out.length) {
      if (line.trim()) throw new Error(`${at}: text before the first section`);
      return;
    }
    body.push(line);
  });
  close();
  return out;
}
