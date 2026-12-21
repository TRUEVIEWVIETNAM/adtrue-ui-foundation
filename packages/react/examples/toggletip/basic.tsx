import { Link, Toggletip } from "@adtrue/react";

export default function Example() {
  return (
    <div className="at-stack at-stack--row at-stack--gap-1">
      <span>Lượt phát</span>
      <Toggletip label="Giải thích Lượt phát">
        <p>Lượt phát được tính khi video chạy đủ 5 giây.</p>
        <p><Link href="#">Xem cách tính</Link></p>
      </Toggletip>
    </div>
  );
}
