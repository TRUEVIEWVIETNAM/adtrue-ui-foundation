import { Dialog } from "@adtrue/react";

declare global {
  interface Window { __calls: boolean[] }
}

/** Parent keeps the dialog open no matter what the user does. */
export default function Fixture() {
  window.__calls ??= [];
  return (
    <Dialog id="ctl" title="Luôn mở" closeLabel="Đóng" open onOpenChange={(o) => window.__calls.push(o)}>
      <p>Nội dung</p>
    </Dialog>
  );
}
