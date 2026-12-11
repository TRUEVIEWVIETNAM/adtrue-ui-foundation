import { Sidebar, SidebarGroup, SidebarItem, SidebarNav, SidebarSubitem } from "@adtrue/react";

export default function Example() {
  return (
    <Sidebar aria-label="Điều hướng chính">
      <SidebarNav aria-label="Menu">
        <SidebarItem href="#" icon="layout-dashboard">Tổng quan</SidebarItem>
        <SidebarGroup label="Thiết bị" icon="device-desktop" defaultOpen>
          <SidebarSubitem href="#" current>Màn hình</SidebarSubitem>
          <SidebarSubitem href="#">Nhóm màn hình</SidebarSubitem>
          <SidebarSubitem href="#">Lịch bảo trì</SidebarSubitem>
        </SidebarGroup>
        <SidebarGroup label="Báo cáo" icon="chart-bar">
          <SidebarSubitem href="#">Lượt phát</SidebarSubitem>
          <SidebarSubitem href="#">Doanh thu</SidebarSubitem>
        </SidebarGroup>
      </SidebarNav>
    </Sidebar>
  );
}
