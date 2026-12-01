import { RingProgress } from "@adtrue/react";

export default function Example() {
  return (
    <RingProgress value={64} label="Tỷ lệ màn hình đang trực tuyến" display={<span data-at-longtext="">64% màn hình trực tuyến</span>} />
  );
}
