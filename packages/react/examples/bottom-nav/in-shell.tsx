import { AppShell, AppShellMain, BottomNav, BottomNavItem } from "@adtrue/react";

export default function Example() {
  return (
    <AppShell bottomNav>
      <AppShellMain id="content">
        <div>Dòng nội dung 1 của trang.</div>
        <div>Dòng nội dung 2 của trang.</div>
        <div>Dòng nội dung 3 của trang.</div>
        <div>Dòng nội dung 4 của trang.</div>
        <div>Dòng nội dung 5 của trang.</div>
        <div>Dòng nội dung 6 của trang.</div>
        <div>Dòng nội dung 7 của trang.</div>
        <div>Dòng nội dung 8 của trang.</div>
        <div>Dòng nội dung 9 của trang.</div>
        <div>Dòng nội dung 10 của trang.</div>
        <div>Dòng nội dung 11 của trang.</div>
        <div>Dòng nội dung 12 của trang.</div>
        <div>Dòng nội dung 13 của trang.</div>
        <div>Dòng nội dung 14 của trang.</div>
        <div>Dòng nội dung 15 của trang.</div>
        <div>Dòng nội dung 16 của trang.</div>
        <div>Dòng nội dung 17 của trang.</div>
        <div>Dòng nội dung 18 của trang.</div>
        <div>Dòng nội dung 19 của trang.</div>
        <div>Dòng nội dung 20 của trang.</div>
        <div>Dòng nội dung 21 của trang.</div>
        <div>Dòng nội dung 22 của trang.</div>
        <div>Dòng nội dung 23 của trang.</div>
        <div>Dòng nội dung 24 của trang.</div>
        <div>Dòng nội dung 25 của trang.</div>
        <div>Dòng nội dung 26 của trang.</div>
        <div>Dòng nội dung 27 của trang.</div>
        <div>Dòng nội dung 28 của trang.</div>
        <div>Dòng nội dung 29 của trang.</div>
        <div>Dòng nội dung 30 của trang.</div>
        <div>Dòng nội dung 31 của trang.</div>
        <div>Dòng nội dung 32 của trang.</div>
        <div>Dòng nội dung 33 của trang.</div>
        <div>Dòng nội dung 34 của trang.</div>
        <div>Dòng nội dung 35 của trang.</div>
        <div>Dòng nội dung 36 của trang.</div>
        <div>Dòng nội dung 37 của trang.</div>
        <div>Dòng nội dung 38 của trang.</div>
        <div>Dòng nội dung 39 của trang.</div>
        <div>Dòng nội dung 40 của trang.</div>
        <div id="bn-last">Dòng cuối, phải nằm trên thanh điều hướng.</div>
      </AppShellMain>
      <BottomNav aria-label="Điều hướng chính">
        <BottomNavItem href="#" icon="layout-dashboard" current>Tổng quan</BottomNavItem>
        <BottomNavItem href="#" icon="device-desktop" badge={2}>Màn hình</BottomNavItem>
        <BottomNavItem href="#" icon="photo-video">Media</BottomNavItem>
        <BottomNavItem href="#" icon="chart-bar">Báo cáo</BottomNavItem>
        <BottomNavItem href="#" icon="dots">Thêm</BottomNavItem>
      </BottomNav>
    </AppShell>
  );
}
