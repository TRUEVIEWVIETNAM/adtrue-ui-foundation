import { useState } from "react";
import { MultiSelect } from "@adtrue/react";

declare global {
  interface Window { __ms: string[][]; __setMs: (v: string[]) => void }
}

export default function Fixture() {
  const [value, setValue] = useState<string[]>(["hn"]);
  window.__ms ??= [];
  window.__setMs = setValue;
  return (
    <MultiSelect
      id="ms"
      label="Khu vực"
      options={[{ label: "Hà Nội", value: "hn" }, { label: "TP.HCM", value: "hcm" }, { label: "Đà Nẵng", value: "dn" }]}
      value={value}
      onValueChange={(v) => { window.__ms.push(v); setValue(v); }}
    />
  );
}
