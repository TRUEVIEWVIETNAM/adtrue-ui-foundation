import type { ReactNode } from "react";
import {
  AppShell, AppShellMain, AppShellSidebar, AppShellTopbar,
  Sidebar, SidebarBrand, SidebarClose, SidebarItem, SidebarLogo, SidebarNav,
  Topbar, TopbarMenu, TopbarTitle,
} from "@adtrue/react";

/** App shell shared by every page (already done: build the page in app/playlists/new/page.tsx). */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <head>
        <link rel="stylesheet" href="/adtrue-ui/adtrue-reset.css" />
        <link rel="stylesheet" href="/adtrue-ui/adtrue.css" />
      </head>
      <body className="at-root">
        <AppShell>
          <AppShellSidebar>
            <Sidebar id="at-nav" aria-label="Điều hướng chính">
              <SidebarBrand><SidebarLogo src="/adtrue-ui/brand/logo.png" alt="AdTRUE" /></SidebarBrand>
              <SidebarNav aria-label="Menu">
                <SidebarItem href="/screens" icon="device-desktop">Màn hình</SidebarItem>
                <SidebarItem href="/playlists" icon="playlist" current>Playlists</SidebarItem>
              </SidebarNav>
              <SidebarClose href="#">Đóng menu</SidebarClose>
            </Sidebar>
          </AppShellSidebar>
          <AppShellTopbar>
            <Topbar>
              <TopbarMenu label="Mở menu" />
              <TopbarTitle>Công ty ATT Việt Nam</TopbarTitle>
            </Topbar>
          </AppShellTopbar>
          <AppShellMain as="main" id="content">{children}</AppShellMain>
        </AppShell>
      </body>
    </html>
  );
}
