import { useState } from "react";
import { DatePicker } from "@adtrue/react";

declare global {
  interface Window { __dates: string[] }
}

/** Parent owns the value and ignores every change (stays 2026-11-30). */
export default function Fixture() {
  const [value] = useState("2026-11-30");
  window.__dates ??= [];
  return <DatePicker id="d" name="start" aria-label="Ngày" value={value} onValueChange={(v) => window.__dates.push(v)} />;
}
