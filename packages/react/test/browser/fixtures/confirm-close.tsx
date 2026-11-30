import { Confirm, DialogTrigger } from "@adtrue/react";

declare global {
  interface Window { __confirmed: number }
}

export default function Fixture() {
  window.__confirmed ??= 0;
  return (
    <>
      <DialogTrigger target="cc">Xoá</DialogTrigger>
      <Confirm id="cc" title="Xoá?" description="Không hoàn tác được." confirmLabel="Xoá" onConfirm={() => { window.__confirmed++; }} />
    </>
  );
}
