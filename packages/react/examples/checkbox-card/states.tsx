import { CheckboxCard, CheckboxCardGroup, FormField, FormFieldError, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={4}>
      <CheckboxCardGroup legend="Kênh thông báo">
        <CheckboxCard name="channel-s" value="email" defaultChecked title="Email" description="Gửi bản tóm tắt mỗi sáng lúc 08:00." />
        <CheckboxCard name="channel-s" value="zalo" title="Zalo" description="Báo ngay khi màn hình mất kết nối." />
        <CheckboxCard name="channel-s" value="sms" disabled title="SMS" description="Chưa có trong gói hiện tại." />
      </CheckboxCardGroup>
      <CheckboxCardGroup legend="Kênh thông báo (chỉ đọc)">
        <CheckboxCard name="channel-ro" value="email" readOnly defaultChecked title="Email" description="Gửi bản tóm tắt mỗi sáng lúc 08:00." />
        <CheckboxCard name="channel-ro" value="zalo" readOnly title="Zalo" description="Báo ngay khi chiến dịch dừng." />
      </CheckboxCardGroup>
      <FormField>
        <CheckboxCardGroup legend="Kênh khẩn cấp" aria-describedby="cc-err">
          <CheckboxCard name="channel-inv" value="sms" invalid aria-describedby="cc-err" title="SMS" description="Tin nhắn khi ngân sách vượt 90%." />
          <CheckboxCard name="channel-inv" value="call" invalid aria-describedby="cc-err" title="Gọi điện" description="Gọi người trực khi hệ thống lỗi." />
        </CheckboxCardGroup>
        <FormFieldError id="cc-err">Chọn ít nhất một kênh khẩn cấp.</FormFieldError>
      </FormField>
    </Stack>
  );
}
