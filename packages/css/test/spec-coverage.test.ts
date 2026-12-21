import { describe, expect, it } from "vitest";
import { components } from "../src/components";
import { STEP3_COMPONENTS } from "../src/registry/catalog";

/** Spec §6 (2026-11-30-adtrue-ui-foundation-design.md) mapped to component names. "Nền" items live in tokens/icons (M1). */
const SPEC_6 = {
  layout: ["app-shell", "sidebar", "topbar", "breadcrumb", "page-header", "container", "grid", "stack", "divider", "auth-layout"],
  input: ["button", "icon-button", "button-group", "input", "textarea", "select", "combobox", "multi-select", "checkbox", "radio", "switch", "slider", "date-picker", "time-picker", "date-range-picker", "file-upload", "form-field", "search"],
  data: ["card", "stat-strip", "table", "list", "description-list", "badge", "status-dot", "tag", "avatar", "tooltip", "timeline", "tree", "chart", "media-thumb"],
  navigation: ["tabs", "segmented", "pagination", "dropdown-menu", "command-palette", "stepper"],
  feedback: ["alert", "toast", "dialog", "drawer", "popover", "confirm", "progress", "spinner", "skeleton", "empty-state", "error-page"],
  // Mantine-style 1.0 (spec 2026-12-01-mantine-style-design.md §3), group A. Mantine's Autocomplete is "combobox".
  mantine: ["number-input", "password-input", "pin-input", "tags-input", "chip", "range-slider", "date-time-picker", "month-picker", "fieldset", "accordion", "indicator", "theme-icon", "ring-progress", "kbd", "spoiler", "hover-card", "loading-overlay", "notification"],
  // Agent kit: PO request 2026-11-30 (spec §6).
  // Design language (spec 2026-12-03-design-language-design.md §5.5, F2 from the ATT MCP Hub feedback).
  designLanguage: ["bottom-nav"],
  // ATT MCP Hub feedback F5 (spec 2026-12-03-icons-table-choice-card-design.md).
  hubF5: ["radio-card", "checkbox-card"],
  // Color scheme toggle (spec 2026-12-10-color-scheme-toggle-design.md).
  colorScheme: ["color-scheme"],
  // AdTRUE Cloud feedback batch 2 (spec 2026-12-11-cloud-feedback-batch2-design.md, group A).
  cloudBatch2: ["skip-link", "form-actions"],
  // Same spec, group C (C6).
  cloudBatch2C: ["drag-handle"],
  // Same spec, group D (D2).
  cloudBatch2D: ["schedule"],
  // AdTRUE Cloud feedback batch 3 (spec 2026-12-15-cloud-feedback-batch3-design.md, group B, item 61).
  cloudBatch3B: ["metric"],
  // Group E (spec 2026-12-15-cloud-feedback-batch3e-design.md): quick filter (pilot proposal, item 70), 76, 78.
  cloudBatch3E: ["quick-filter", "section-nav", "swatch"],
  // Group G (spec 2026-12-15-cloud-feedback-batch3g-design.md): at-preset (pilot proposal).
  cloudBatch3G: ["preset"],
  // Missing components from Carbon and Ant Design (spec 2026-12-17-missing-components-design.md), added batch by batch.
  step3: [...STEP3_COMPONENTS],
  agent: ["message", "prose", "code-block", "tool-call", "attachment", "file-card", "proposal", "suggestions", "feedback", "composer", "conversation-list", "chat"],
};

describe("spec §6 coverage", () => {
  it("registry covers spec §6", () => {
    const names = new Set(components.map((c) => c.name));
    const missing = Object.values(SPEC_6).flat().filter((n) => !names.has(n));
    expect(missing).toEqual([]);
    expect(names.size).toBe(Object.values(SPEC_6).flat().length);
  });
  it("combobox carries Mantine's Autocomplete name", () => {
    const combobox = components.find((c) => c.name === "combobox")!;
    expect(combobox.title.en).toContain("Autocomplete");
  });
});
