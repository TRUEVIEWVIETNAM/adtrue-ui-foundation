import type { ComponentMeta } from "../../css/src/registry/types";

/** Components rendered by client components although their meta has no JS behavior. */
export const CLIENT_EXTRA = new Set(["checkbox"]);

/** Client ("use client") = has an @adtrue/js behavior, or needs a ref/DOM property (CLIENT_EXTRA). */
export const isClientComponent = (c: ComponentMeta) => Boolean(c.behavior) || CLIENT_EXTRA.has(c.name);

/**
 * Server components whose examples hold a client component (auth-layout: a PasswordInput; event-calendar: the "+N sự kiện"
 * popover; card: the danger zone's Confirm), which load @adtrue/js.
 */
export const CLIENT_EXAMPLES = new Set(["auth-layout", "event-calendar", "card"]);

/** The example must render on a client page (demo-next interactive kitchen sink). */
export const hasClientExample = (c: ComponentMeta) => isClientComponent(c) || CLIENT_EXAMPLES.has(c.name);
