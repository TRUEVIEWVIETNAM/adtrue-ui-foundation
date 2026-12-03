import { CheckboxCard, CheckboxCardGroup } from "@adtrue/react";

export default function Example() {
  return (
    <CheckboxCardGroup legend="Kênh thông báo">
      <CheckboxCard name="channel" value="email" title="Email" description="Gửi bản tóm tắt mỗi sáng lúc 08:00." />
      <CheckboxCard name="channel" value="zalo" title="Zalo" description="Báo ngay khi màn hình mất kết nối." />
      <CheckboxCard name="channel" value="app" title="Trong ứng dụng" description="Hiện ở chuông thông báo." />
    </CheckboxCardGroup>
  );
}
