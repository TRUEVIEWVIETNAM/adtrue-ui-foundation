import { RingProgress } from "@adtrue/react";

export default function Example() {
  return (
    <div className="at-stack at-stack--row at-stack--wrap at-stack--gap-6">
      <RingProgress value={0} label="Chưa bắt đầu" />
      <RingProgress value={100} label="Hoàn thành" color="success" />
      <RingProgress value={35} label="Ngân sách đã dùng" color="warning" size={80} thickness={8} />
    </div>
  );
}
