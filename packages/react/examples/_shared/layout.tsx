import { ADTRUE_UI_BASE } from "@adtrue/icons";
import {
  PageHeader, PageHeaderActions, PageHeaderDescription, PageHeaderLink, PageHeaderMain, PageHeaderTitle,
  Sidebar, SidebarBrand, SidebarClose, SidebarFooter, SidebarItem, SidebarLabel, SidebarLogo, SidebarLogoMark, SidebarNav, SidebarSection, SidebarToggle,
  Topbar, TopbarAction, TopbarMenu, TopbarSpacer, TopbarTitle,
} from "@adtrue/react";

/** Demo content shared by the layout examples (mirrors the HTML examples). */
export function DemoSidebar({ id = "at-nav", withDisabled = false }: { id?: string; withDisabled?: boolean }) {
  return (
    <Sidebar id={id} aria-label="Điều hướng chính">
      <SidebarBrand><SidebarLogo src={`${ADTRUE_UI_BASE}/brand/logo.png`} alt="AdTRUE" /><SidebarLogoMark src={`${ADTRUE_UI_BASE}/brand/logo-mark.png`} alt="AdTRUE" /></SidebarBrand>
      <SidebarNav aria-label="Menu">
        <SidebarItem href="#" current icon="layout-dashboard"><SidebarLabel data-at-longtext="">Tổng quan</SidebarLabel></SidebarItem>
        <SidebarSection>Nội dung</SidebarSection>
        <SidebarItem href="#" icon="photo-video">Thư viện media</SidebarItem>
        <SidebarItem href="#" icon="playlist" count={12}>Playlists</SidebarItem>
        <SidebarSection>Thiết bị</SidebarSection>
        <SidebarItem href="#" icon="device-desktop">Màn hình</SidebarItem>
        {withDisabled && <SidebarItem role="link" aria-disabled="true" icon="chart-bar">Báo cáo (sắp có)</SidebarItem>}
      </SidebarNav>
      <SidebarFooter>
        <SidebarItem href="#" icon="settings">Cài đặt</SidebarItem>
        <SidebarToggle controls={id} />
      </SidebarFooter>
      <SidebarClose href="#">Đóng menu</SidebarClose>
    </Sidebar>
  );
}

export function DemoTopbar() {
  return (
    <Topbar>
      <TopbarMenu label="Mở menu" />
      <TopbarTitle data-at-longtext="">Công ty ATT Việt Nam</TopbarTitle>
      <TopbarSpacer />
      <TopbarAction href="#" label="Tài khoản" icon="user" />
    </Topbar>
  );
}

export function DemoPageHeader({ title = "Màn hình" }: { title?: string }) {
  return (
    <PageHeader>
      <PageHeaderMain>
        <PageHeaderTitle data-at-longtext="">{title}</PageHeaderTitle>
        <PageHeaderDescription>43 màn hình · 2 đang online</PageHeaderDescription>
      </PageHeaderMain>
      <PageHeaderActions>
        <PageHeaderLink href="#">Xuất báo cáo</PageHeaderLink>
      </PageHeaderActions>
    </PageHeader>
  );
}
