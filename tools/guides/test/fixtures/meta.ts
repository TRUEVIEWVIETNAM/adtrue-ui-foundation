import type { GuideMeta } from "../../src/types";

export const sample: GuideMeta = {
  id: "sample",
  kind: "ui-pattern",
  title: "Sample",
  summary: { vi: "Mẫu.", en: "Sample." },
  components: ["button", "stack"],
  related: [],
  examples: [
    { id: "one-primary", file: "one-primary.html", title: { vi: "Một nút chính", en: "One primary" }, kind: "do" },
    { id: "two-primary", file: "two-primary.html", title: { vi: "Hai nút chính", en: "Two primaries" }, kind: "dont", breaks: [], why: { vi: "Hai điểm nhấn tranh nhau.", en: "Two focal points compete." } },
  ],
};
export const order = { foundation: [], "ui-pattern": ["sample"], scenario: [] };
