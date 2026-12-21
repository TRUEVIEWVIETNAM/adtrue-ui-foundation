import { Popconfirm } from "@adtrue/react";

declare global {
  interface Window { __resolve?: () => void; __confirmed: number; __calls: number }
}

export default function Fixture() {
  window.__confirmed ??= 0;
  window.__calls ??= 0;
  return (
    <Popconfirm
      trigger="Gỡ"
      title="Gỡ video khỏi playlist?"
      confirmLabel="Gỡ"
      onConfirm={() => (window.__calls++, new Promise<void>((resolve) => { window.__resolve = () => { window.__confirmed++; resolve(); }; }))}
    />
  );
}
