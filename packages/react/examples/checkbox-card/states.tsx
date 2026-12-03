import { CheckboxCard, CheckboxCardGroup } from "@adtrue/react";

export default function Example() {
  return (
    <CheckboxCardGroup legend="Kênh thông báo">
      <CheckboxCard name="channel-s" value="email" defaultChecked title="Email" description="Gửi bản tóm tắt mỗi sáng lúc 08:00." />
      <CheckboxCard name="channel-s" value="zalo" title="Zalo" description="Báo ngay khi màn hình mất kết nối." />
      <CheckboxCard name="channel-s" value="sms" disabled title="SMS" description="Chưa có trong gói hiện tại." />
    </CheckboxCardGroup>
  );
}
