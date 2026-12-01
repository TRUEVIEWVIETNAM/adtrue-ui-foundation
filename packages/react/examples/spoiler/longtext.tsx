import { Spoiler } from "@adtrue/react";

export default function Example() {
  return (
    <Spoiler maxHeight={48}>
      <p data-at-longtext="">
        Ghi chú vận hành rất dài cho đội kỹ thuật: kiểm tra kết nối mạng của từng màn hình trước 7:00 sáng, khởi động lại thiết bị nếu mất tín hiệu quá 5 phút, báo cáo sự cố cho trung tâm điều hành và ghi lại thời gian khắc phục trong nhật ký vận hành hằng ngày.
      </p>
    </Spoiler>
  );
}
