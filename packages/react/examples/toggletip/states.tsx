import { Toggletip } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <div className="at-stack at-stack--row at-stack--gap-1">
        <span>Tỷ lệ phát thành công</span>
        <Toggletip label="Giải thích Tỷ lệ phát thành công"><p>Số lượt phát đủ thời lượng chia cho số lượt theo lịch.</p></Toggletip>
      </div>
      <div className="at-stack at-stack--row at-stack--gap-1">
        <span>Độ phủ</span>
        <Toggletip label="Giải thích Độ phủ" defaultOpen><p>Số màn hình đã phát ít nhất một lần trong khung giờ.</p></Toggletip>
      </div>
    </>
  );
}
