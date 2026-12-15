import { SectionNav, SectionNavLink } from "@adtrue/react";

export default function Example() {
  return (
    <SectionNav label="Cài đặt màn hình">
      <SectionNavLink href="#general" current>Chung</SectionNavLink>
      <SectionNavLink href="#network" data-at-longtext="">Mạng</SectionNavLink>
      <SectionNavLink href="#display">Hiển thị</SectionNavLink>
    </SectionNav>
  );
}
