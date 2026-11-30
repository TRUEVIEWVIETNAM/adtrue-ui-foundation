import { useState } from "react";
import { Feedback } from "@adtrue/react";

declare global {
  interface Window { __votes: (string | null)[] }
}

/** Parent accepts "up" and null but rejects "down". */
export default function Fixture() {
  const [value, setValue] = useState<"up" | "down" | null>(null);
  window.__votes ??= [];
  return <Feedback value={value} onValueChange={(v) => { window.__votes.push(v); if (v !== "down") setValue(v); }} />;
}
