import { Toggletip } from "@adtrue/react";

export default function Example() {
  return (
    <div className="at-stack at-stack--row at-stack--gap-1">
      <span>Lượt phát</span>
      <Toggletip label="Giải thích Lượt phát">
        <p data-at-longtext="">Lượt phát được tính khi video chạy đủ 5 giây trên màn hình đang online, không tính lượt phát lại do mất kết nối và không tính video chèn của toà nhà.</p>
      </Toggletip>
    </div>
  );
}
