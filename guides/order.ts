import type { GuideOrder } from "../tools/guides/src/types";

/** Sidebar order of every guide (spec §2). A folder under guides/ that is not listed here is an error. */
export const GUIDE_ORDER: GuideOrder = {
  foundation: ["principles", "layout", "responsive", "content"],
  "ui-pattern": ["navigation", "global-header", "forms", "data-tables", "common-actions", "dialogs", "loading", "saving", "empty-states", "overflow-content", "notification-messaging", "status-indicators", "degraded-experiences", "progressive-disclosure", "data-visualization"],
  scenario: ["create", "edit", "delete", "filter", "search", "view", "sign-in"],
};
