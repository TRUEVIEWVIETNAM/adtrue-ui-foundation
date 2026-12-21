import { ColorPicker } from "@adtrue/react";

declare global {
  interface Window { __values: unknown[] }
}

export default function Fixture() {
  window.__values ??= [];
  return <ColorPicker id="cpc" name="brand_color" aria-label="Màu thương hiệu" value="#5b3cc4" onChange={(v) => window.__values.push(v)} />;
}
