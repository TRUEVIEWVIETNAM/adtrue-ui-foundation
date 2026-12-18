import { ImagePreview } from "@adtrue/react";

declare global {
  interface Window { __index: number[] }
}

const images = [1, 2, 3].map((n) => ({ src: `/adtrue-ui/examples/image-preview/assets/photo-${n}.svg`, alt: `Ảnh ${n}`, caption: `Banner ${n}` }));

export default function Fixture() {
  window.__index ??= [];
  return <ImagePreview images={images} open index={0} onIndexChange={(i) => window.__index.push(i)} />;
}
