import { HoverCard } from "@adtrue/react";

export default function Example() {
  return (
    <div>
      Màn hình:{" "}
      <HoverCard target={<a href="#led-02" data-at-longtext="">LED 02</a>} label="Thông tin màn hình">
        <p>Màn hình LED ngoài trời tầng hầm khu B, kết nối qua mạng 4G dự phòng khi mất cáp quang.</p>
      </HoverCard>
    </div>
  );
}
