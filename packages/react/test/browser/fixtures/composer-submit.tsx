import { useState } from "react";
import { Composer } from "@adtrue/react";

declare global {
  interface Window { __sent: string[]; __stops: number }
}

/** Parent sets running after a submit; Stop clears it. */
export default function Fixture() {
  const [running, setRunning] = useState(false);
  window.__sent ??= [];
  window.__stops ??= 0;
  return (
    <Composer
      id="cs"
      label="Câu hỏi cho trợ lý"
      running={running}
      onSubmit={(v) => { window.__sent.push(v); setRunning(true); }}
      onStop={() => { window.__stops++; setRunning(false); }}
    />
  );
}
