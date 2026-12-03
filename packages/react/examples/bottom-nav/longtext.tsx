import { BottomNav, BottomNavItem, BottomNavLabel } from "@adtrue/react";

export default function Example() {
  return (
    <BottomNav aria-label="Điều hướng chính">
      <BottomNavItem href="#" icon="layout-dashboard" current>Tổng quan</BottomNavItem>
      <BottomNavItem href="#" icon="device-desktop" badge={2}><BottomNavLabel data-at-longtext="">Màn hình</BottomNavLabel></BottomNavItem>
      <BottomNavItem href="#" icon="photo-video">Media</BottomNavItem>
      <BottomNavItem href="#" icon="chart-bar">Báo cáo</BottomNavItem>
      <BottomNavItem href="#" icon="dots">Thêm</BottomNavItem>
    </BottomNav>
  );
}
