import { useState } from "react";
import { Preset, PresetItem } from "@adtrue/react";

declare global {
  interface Window { __applied: unknown[] }
}

/** A controlled React input: the preset must reach its state through onChange, and onApply reports the values. */
export default function Fixture() {
  window.__applied ??= [];
  const [budget, setBudget] = useState("1000000");
  return (
    <form>
      <Preset label="Ngân sách" onApply={(v) => window.__applied.push(v)}>
        <PresetItem values={{ budget: "5000000" }}>5 triệu</PresetItem>
      </Preset>
      <label htmlFor="pc-budget">Ngân sách</label>
      <input id="pc-budget" name="budget" value={budget} onChange={(e) => setBudget(e.target.value)} />
      <output id="pc-state">{budget}</output>
    </form>
  );
}
