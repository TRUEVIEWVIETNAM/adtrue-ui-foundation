import { useState } from "react";
import { Combobox } from "@adtrue/react";

declare global {
  interface Window { __setOpts: (o: string[]) => void; __cbv: string[] }
}

export default function Fixture() {
  const [opts, setOpts] = useState(["Alpha", "Beta"]);
  const [value, setValue] = useState("");
  window.__setOpts = setOpts;
  window.__cbv ??= [];
  return (
    <>
      <Combobox id="cd" aria-label="Màn hình" options={opts} value={value} onValueChange={(v) => { window.__cbv.push(v); setValue(v); }} />
      <button type="button" id="other">Khác</button>
    </>
  );
}
