import { HoverCard } from "@adtrue/react";

export default function Example() {
  return (
    <div>
      Màn hình{" "}
      <HoverCard target={<a href="#led-01">LED 01</a>} label="Thông tin LED 01">
        <p><strong>Vincom Bà Triệu · LED 01</strong></p>
        <p>Đang phát · 12 lượt / giờ</p>
      </HoverCard>{" "}
      đang phát chiến dịch Tết.
    </div>
  );
}
