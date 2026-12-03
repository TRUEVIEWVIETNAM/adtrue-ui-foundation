import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { guideMetas } from "../../../guides/index";
import { GUIDE_ORDER } from "../../../guides/order";
import { loadGuides } from "./load";
import type { Guide } from "./types";

/** The repo's guides/ folder. */
export const GUIDES_ROOT = join(fileURLToPath(import.meta.url), "..", "..", "..", "..", "guides");

/** Every guide of the repo, in sidebar order. Bundlers (Astro) move this file: they pass the real guides/ folder. */
export function loadAllGuides(root: string = GUIDES_ROOT): Guide[] {
  return loadGuides(root, guideMetas, GUIDE_ORDER);
}
