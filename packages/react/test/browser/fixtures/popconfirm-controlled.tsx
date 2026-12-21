import { useState } from "react";
import { Popconfirm } from "@adtrue/react";

declare global {
  interface Window { __popCalls: boolean[] }
}

export default function Fixture() {
  const [open, setOpen] = useState(false);
  window.__popCalls ??= [];
  return (
    <>
      <Popconfirm
        trigger="Gỡ"
        title="Gỡ video khỏi playlist?"
        confirmLabel="Gỡ"
        open={open}
        onOpenChange={(o) => (window.__popCalls.push(o), setOpen(o))}
        onConfirm={() => undefined}
      />
      <output id="state">{String(open)}</output>
    </>
  );
}
