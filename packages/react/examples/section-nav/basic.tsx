import { SectionNav, SectionNavLink } from "@adtrue/react";

export default function Example() {
  return (
    <SectionNav label="Cài đặt màn hình">
      <SectionNavLink href="#general" current>Chung</SectionNavLink>
      <SectionNavLink href="#network">Mạng</SectionNavLink>
      <SectionNavLink href="#display">Hiển thị</SectionNavLink>
      <SectionNavLink href="#schedule">Lịch bật tắt</SectionNavLink>
      <SectionNavLink href="#alerts">Cảnh báo</SectionNavLink>
      <SectionNavLink href="#advanced">Nâng cao</SectionNavLink>
    </SectionNav>
  );
}
