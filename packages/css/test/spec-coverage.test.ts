import { describe, expect, it } from "vitest";
import { components } from "../src/components";

/** Spec §6 (2026-11-30-adtrue-ui-foundation-design.md) mapped to component names. "Nền" items live in tokens/icons (M1). */
const SPEC_6 = {
  layout: ["app-shell", "sidebar", "topbar", "breadcrumb", "page-header", "container", "grid", "stack", "divider", "auth-layout"],
  input: ["button", "icon-button", "button-group", "input", "textarea", "select", "combobox", "multi-select", "checkbox", "radio", "switch", "slider", "date-picker", "time-picker", "date-range-picker", "file-upload", "form-field", "search"],
  data: ["card", "stat-strip", "table", "list", "description-list", "badge", "status-dot", "tag", "avatar", "tooltip", "timeline", "tree", "chart", "media-thumb"],
  navigation: ["tabs", "segmented", "pagination", "dropdown-menu", "command-palette", "stepper"],
  feedback: ["alert", "toast", "dialog", "drawer", "popover", "confirm", "progress", "spinner", "skeleton", "empty-state", "error-page"],
  // Agent kit: PO request 2026-11-30 (spec §6).
  agent: ["message", "prose", "code-block", "tool-call", "attachment", "file-card", "proposal", "suggestions", "feedback", "composer", "conversation-list", "chat"],
};

describe("spec §6 coverage", () => {
  it("registry covers spec §6", () => {
    const names = new Set(components.map((c) => c.name));
    const missing = Object.values(SPEC_6).flat().filter((n) => !names.has(n));
    expect(missing).toEqual([]);
    expect(names.size).toBe(Object.values(SPEC_6).flat().length);
  });
});
