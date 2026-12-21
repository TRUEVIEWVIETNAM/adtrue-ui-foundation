import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { ComponentMeta, StateId } from "../src/registry";
import { GROUP_REQUIRED, STATE_SPECS, BANNED_STATE_MODIFIERS, SET_BY_SCRIPT, STATE_DEBT, STYLED_ELSEWHERE, allClasses, components, declaredStates, missingStates, requiredStates, stateSpec, validateRegistry } from "../src/registry";

/** Spec 2026-12-16-state-framework-design.md. */
const fake = (over: Partial<ComponentMeta>): ComponentMeta => ({
  name: "fake", group: "input", title: { vi: "x", en: "x" }, summary: { vi: "x", en: "x" },
  use: { vi: [], en: [] }, avoid: { vi: [], en: [] }, root: "at-fake", modifiers: [], elements: [],
  states: [], aria: [], parents: [], noJs: "", a11y: [], mistakes: [], examples: [], ...over,
});

describe("state vocabulary", () => {
  it("has the 13 canonical states in spec order", () => {
    expect(STATE_SPECS.map((s) => s.id)).toEqual([
      "disabled", "readonly", "loading", "selected", "indeterminate", "expanded",
      "invalid", "warning", "success", "empty", "skeleton", "error", "overflow",
    ]);
  });

  it("aria-busy means loading; skeleton is drawn with at-skeleton", () => {
    expect(stateSpec("loading")!.attrs).toEqual(["aria-busy"]);
    expect(stateSpec("skeleton")!.attrs).not.toContain("aria-busy");
    expect(stateSpec("skeleton")!.attrs).toContain("at-skeleton");
  });

  it("warning and success use data-validation", () => {
    expect(stateSpec("warning")!.attrs).toEqual(["data-validation"]);
    expect(stateSpec("warning")!.values).toEqual(["warning"]);
    expect(stateSpec("success")!.values).toEqual(["success"]);
  });

  it("input group requires disabled, readonly, invalid", () => {
    expect(GROUP_REQUIRED.input).toEqual(["disabled", "readonly", "invalid"]);
  });

  it("requiredStates = group ∪ requiredStates − exemptions", () => {
    const c = fake({
      requiredStates: ["loading"],
      stateExemptions: [{ id: "readonly", reason: { vi: "x".repeat(20), en: "x".repeat(20) } }],
    });
    expect(requiredStates(c)).toEqual(["disabled", "invalid", "loading"]);
  });

  it("every state has meaning and visual rule in both languages", () => {
    for (const s of STATE_SPECS) {
      for (const k of ["meaning", "visual"] as const) {
        expect(s[k].vi.trim(), `${s.id}.${k}.vi`).not.toBe("");
        expect(s[k].en.trim(), `${s.id}.${k}.en`).not.toBe("");
      }
    }
  });
});

describe("state markup", () => {
  it("every declared state has a canonical id and markup", () => {
    const bad: string[] = [];
    for (const c of components) {
      for (const st of c.states) {
        if (st.id === "custom") continue;
        const spec = stateSpec(st.id);
        const attrOk = spec && spec.attrs.includes(st.attr);
        const valuesOk = !spec?.values || (st.values ?? []).every((v) => spec.values!.includes(v));
        if (!attrOk || !valuesOk) bad.push(`${c.name}: ${st.attr} as ${st.id}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("validateRegistry reports non-canonical state markup", () => {
    const c = fake({ states: [{ id: "disabled", attr: "aria-busy", meaning: "x" }] });
    expect(validateRegistry([c], "", () => "")).toContain("fake: state aria-busy is not valid markup for disabled");
  });

  it("no exemption for a declared state", () => {
    for (const c of components) {
      const declared = new Set(declaredStates(c));
      const both = (c.stateExemptions ?? []).map((e) => e.id).filter((id) => declared.has(id));
      expect(both, c.name).toEqual([]);
    }
  });

  it("exemptions give a reason", () => {
    for (const c of components)
      for (const e of c.stateExemptions ?? []) {
        expect(e.reason.vi.trim().length, `${c.name}/${e.id} vi`).toBeGreaterThanOrEqual(20);
        expect(e.reason.en.trim().length, `${c.name}/${e.id} en`).toBeGreaterThanOrEqual(20);
      }
  });

  it("component defaults and exemptions from the spec are in place", () => {
    const byName = (n: string) => components.find((c) => c.name === n)!;
    for (const n of ["combobox", "multi-select", "search", "file-upload", "tags-input"]) expect(requiredStates(byName(n)), n).toContain("loading");
    for (const n of ["table", "list", "tree", "chart", "description-list", "timeline", "stat-strip", "metric", "schedule"])
      for (const id of ["empty", "skeleton", "error"] as const) expect(requiredStates(byName(n)), `${n} ${id}`).toContain(id);
    expect(requiredStates(byName("button-group"))).toEqual([]);
    expect(requiredStates(byName("form-field"))).toEqual(["invalid"]);
    expect(requiredStates(byName("form-actions"))).toEqual([]);
    expect(requiredStates(byName("breadcrumb"))).toEqual(["selected"]);
  });
});

const dir = (name: string) => join(__dirname, "..", "src", "components", name);
const cssOf = (name: string) => readdirSync(dir(name)).filter((f) => f.endsWith(".css")).map((f) => readFileSync(join(dir(name), f), "utf8")).join("\n");
const exampleOf = (name: string, file: string) => {
  const p = join(dir(name), "examples", file);
  return existsSync(p) ? readFileSync(p, "utf8") : "";
};

describe("state coverage", () => {
  it("every required state is declared, exempted or in debt", () => {
    const gaps: string[] = [];
    for (const c of components) for (const id of missingStates(c)) if (!(STATE_DEBT[c.name] ?? []).includes(id)) gaps.push(`${c.name}: ${id}`);
    expect(gaps).toEqual([]);
  });

  it("declared states have CSS", () => {
    const gaps: string[] = [];
    for (const c of components) {
      const css = cssOf(c.name);
      for (const id of declaredStates(c)) {
        const re = stateSpec(id)?.css;
        if (re && !re.test(css) && !STYLED_ELSEWHERE[c.name]?.[id]) gaps.push(`${c.name}: ${id}`);
      }
    }
    expect(gaps).toEqual([]);
  });

  it("declared states appear in an example", () => {
    const gaps: string[] = [];
    for (const c of components) {
      for (const st of c.states) {
        if (st.id === "custom") continue;
        if (SET_BY_SCRIPT[c.name]?.includes(st.attr)) continue;
        const html = c.examples.map((e) => exampleOf(c.name, e.file)).join("\n");
        if (!html.includes(st.attr)) gaps.push(`${c.name}: ${st.attr} (${st.id})`);
      }
    }
    expect(gaps).toEqual([]);
  });

  it("no state classes as modifiers", () => {
    const gaps: string[] = [];
    for (const c of components)
      for (const m of c.modifiers)
        if (BANNED_STATE_MODIFIERS.includes(m) && !(STATE_DEBT[c.name] ?? []).includes(`--${m}`) && !(c.deprecated ?? []).some((d) => d.modifier === m))
          gaps.push(`${c.root}--${m}`);
    expect(gaps).toEqual([]);
  });

  it("debt only shrinks", () => {
    const stale: string[] = [];
    for (const [name, entries] of Object.entries(STATE_DEBT)) {
      const c = components.find((x) => x.name === name);
      if (!c) { stale.push(`${name}: unknown component, remove it from state-debt.json`); continue; }
      const missing = new Set<string>(missingStates(c));
      for (const e of entries) {
        const still = e.startsWith("--") ? c.modifiers.includes(e.slice(2)) : missing.has(e);
        if (!still) stale.push(`${name}: "${e}" is no longer missing, remove it from state-debt.json`);
      }
    }
    expect(stale).toEqual([]);
  });

  it("debt is not used for exempted states", () => {
    for (const c of components) {
      const exempt = (c.stateExemptions ?? []).map((e) => e.id as string);
      expect((STATE_DEBT[c.name] ?? []).filter((e) => exempt.includes(e)), c.name).toEqual([]);
    }
  });

  it("the debt list never covers agent components", () => {
    for (const c of components.filter((x) => x.group === "agent")) expect(STATE_DEBT[c.name], c.name).toBeUndefined();
  });
});

describe("state debt batch 1 (spec 2026-12-16-state-debt-design.md)", () => {
  const byName = (n: string) => components.find((c) => c.name === n)!;

  it("data-state attrs are real classes", () => {
    const known = allClasses(components);
    for (const s of STATE_SPECS.filter((x) => x.kind === "data" && x.id !== "overflow"))
      for (const a of s.attrs) expect(known.has(a), `${s.id}: ${a}`).toBe(true);
  });

  it("table and chart declare empty", () => {
    expect(declaredStates(byName("table"))).toContain("empty");
    expect(declaredStates(byName("chart"))).toContain("empty");
  });

  it("states that already had CSS are declared (state-debt batch 1, §2)", () => {
    const pairs: [string, string][] = [
      ...["icon-button", "checkbox", "radio", "switch", "slider", "chip", "range-slider", "swatch", "segmented", "number-input", "textarea", "select"].map((n): [string, string] => [n, "disabled"]),
      ["tags-input", "invalid"], ["multi-select", "invalid"], ["pagination", "selected"], ["command-palette", "selected"],
    ];
    for (const [n, id] of pairs) expect(declaredStates(byName(n)), `${n} ${id}`).toContain(id);
  });
  it("navigation disabled / selected are declared or exempted (state-debt batch 1, §5)", () => {
    const pairs: [string, StateId][] = [
      ["sidebar", "disabled"], ["quick-filter", "disabled"], ["section-nav", "disabled"], ["tabs", "disabled"], ["bottom-nav", "disabled"],
      ["pagination", "disabled"], ["dropdown-menu", "disabled"], ["dropdown-menu", "selected"], ["topbar", "disabled"], ["topbar", "selected"],
      ["color-scheme", "disabled"], ["command-palette", "disabled"], ["stepper", "disabled"],
    ];
    for (const [name, id] of pairs) {
      const c = byName(name);
      const ok = declaredStates(c).includes(id) || (c.stateExemptions ?? []).some((e) => e.id === id);
      expect(ok, `${name}: ${id}`).toBe(true);
      expect(STATE_DEBT[name] ?? [], `${name} debt`).not.toContain(id);
    }
  });
});

describe("state debt batch 2 (spec 2026-12-16-state-debt-design.md)", () => {
  const byName = (n: string) => components.find((c) => c.name === n)!;
  const done = (name: string, id: StateId) => {
    const c = byName(name);
    const ok = declaredStates(c).includes(id) || (c.stateExemptions ?? []).some((e) => e.id === id);
    expect(ok, `${name}: ${id}`).toBe(true);
    expect(STATE_DEBT[name] ?? [], `${name} debt`).not.toContain(id);
  };

  it("choice controls declare readonly and invalid (§6)", () => {
    for (const c of ["checkbox", "switch", "chip", "checkbox-card", "radio", "radio-card", "segmented", "slider", "range-slider"]) {
      done(c, "readonly");
      done(c, "invalid");
    }
    done("swatch", "readonly");
  });
});


describe("state debt batch 3 (spec 2026-12-16-state-debt-design.md)", () => {
  const doneData = (name: string) => {
    const c = components.find((x) => x.name === name)!;
    for (const id of ["empty", "skeleton", "error"] as StateId[]) {
      const ok = declaredStates(c).includes(id) || (c.stateExemptions ?? []).some((e) => e.id === id);
      expect(ok, `${name}: ${id}`).toBe(true);
      expect(STATE_DEBT[name] ?? [], `${name} debt`).not.toContain(id);
    }
  };
  it("table and chart (§8)", () => ["table", "chart"].forEach(doneData));
  it("metric, stat-strip, schedule (§8)", () => ["metric", "stat-strip", "schedule"].forEach(doneData));
  it("media-thumb uses data-state and owes nothing (§9); the debt list is empty", () => {
    expect(STATE_DEBT).toEqual({});
    const media = components.find((x) => x.name === "media-thumb")!;
    expect(media.states.some((s) => s.attr === "data-state")).toBe(true);
    expect((media.deprecated ?? []).map((d) => d.modifier).sort()).toEqual(["error", "processing"]);
  });
  it("list, tree, timeline, description-list (§8)", () => ["list", "tree", "timeline", "description-list"].forEach(doneData));
});
