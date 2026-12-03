import { CheckboxCard, CheckboxCardGroup } from "@adtrue/react";

export default function Example() {
  return (
    <CheckboxCardGroup legend="Kênh thông báo">
      <CheckboxCard name="channel-l" value="email" title={<span data-at-longtext="">Email</span>} description="Gửi bản tóm tắt mỗi sáng lúc 08:00." />
      <CheckboxCard name="channel-l" value="zalo" title="Zalo" description="Báo ngay khi màn hình mất kết nối." />
      <CheckboxCard name="channel-l" value="app" title="Trong ứng dụng" description="Hiện ở chuông thông báo." />
    </CheckboxCardGroup>
  );
}
