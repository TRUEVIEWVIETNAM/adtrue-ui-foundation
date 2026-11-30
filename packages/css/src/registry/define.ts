import type { ComponentMeta } from "./types";

/** Identity helper so meta.ts files are type-checked. */
export function defineComponent(meta: ComponentMeta): ComponentMeta {
  return meta;
}
