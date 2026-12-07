// Shared by the guide components: every guide, and helpers for links that respect the base and the locale.
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { loadAllGuides, type Guide, type GuideKind, KIND_DIR } from "@adtrue/guides";

// The built site bundles @adtrue/guides, so find the repo's guides/ folder through the package instead of import.meta.url.
const root = join(dirname(createRequire(import.meta.url).resolve("@adtrue/guides/package.json")), "..", "..", "guides");
export const guides: Guide[] = loadAllGuides(root);
export const guideKey = (g: Guide) => `${g.meta.kind}/${g.meta.id}`;
export const findGuide = (key: string) => guides.find((g) => guideKey(g) === key);
/** Site path of a docs page, with the base and /vi for Vietnamese: href("en", "components/button/"). */
export function href(lang: "vi" | "en", path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return `${base}${lang === "vi" ? "/vi" : ""}/${path}`;
}
export const guidePath = (kind: GuideKind, id: string) => `${KIND_DIR[kind]}/${id}/`;
