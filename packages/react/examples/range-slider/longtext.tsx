import { RangeSlider } from "@adtrue/react";

export default function Example() {
  return (
    <RangeSlider legend={<span data-at-longtext="">Ngân sách cho mỗi màn hình trong toàn bộ thời gian chạy chiến dịch (triệu đồng)</span>} min={0} max={500} step={10} defaultValue={[50, 300]} />
  );
}
