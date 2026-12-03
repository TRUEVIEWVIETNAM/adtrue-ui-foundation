import { RadioCard, RadioCardGroup } from "@adtrue/react";

export default function Example() {
  return (
    <RadioCardGroup legend="Vai trò của khách">
      <RadioCard name="role" value="viewer" title="Khách xem" description="Chỉ xem báo cáo của công ty được mời." />
      <RadioCard name="role" value="editor" title="Biên tập" description="Sửa playlist và lịch phát, không duyệt chiến dịch." />
      <RadioCard name="role" value="admin" title="Quản trị công ty" description="Toàn quyền trong công ty, kể cả mời người dùng." />
    </RadioCardGroup>
  );
}
