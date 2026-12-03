import { RadioCard, RadioCardGroup } from "@adtrue/react";

export default function Example() {
  return (
    <RadioCardGroup legend="Vai trò của khách">
      <RadioCard name="role-l" value="viewer" title={<span data-at-longtext="">Khách xem</span>} description="Chỉ xem báo cáo của công ty được mời." />
      <RadioCard name="role-l" value="editor" title="Biên tập" description="Sửa playlist và lịch phát, không duyệt chiến dịch." />
      <RadioCard name="role-l" value="admin" title="Quản trị công ty" description="Toàn quyền trong công ty, kể cả mời người dùng." />
    </RadioCardGroup>
  );
}
