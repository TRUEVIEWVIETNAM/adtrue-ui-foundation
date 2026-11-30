import type { ComponentMeta } from "../../css/src/registry/types";

/** Components rendered by client components although their meta has no JS behavior. */
export const CLIENT_EXTRA = new Set(["checkbox"]);

/** Client ("use client") = has an @adtrue/js behavior, or needs a ref/DOM property (CLIENT_EXTRA). */
export const isClientComponent = (c: ComponentMeta) => Boolean(c.behavior) || CLIENT_EXTRA.has(c.name);
