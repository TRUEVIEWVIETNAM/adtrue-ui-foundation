import type { ReactNode } from "react";
import { Icon, ADTRUE_UI_BASE, type IconName } from "@adtrue/icons";
import {
  AppShell, AppShellMain, ColorSchemeToggle, AppShellSidebar, AppShellTopbar, CommandPalette,
  PageHeader, PageHeaderActions, PageHeaderDescription, PageHeaderMain, PageHeaderTitle,
  Sidebar, SidebarBrand, SidebarClose, SidebarFooter, SidebarItem, SidebarLogo, SidebarLogoMark, SidebarNav, SidebarSection, SidebarToggle,
  Topbar, TopbarAccount, TopbarAction, TopbarCrumb, TopbarPanelToggle, TopbarCurrent, TopbarMenu, TopbarSearch, TopbarSep, TopbarSpacer, TopbarTitle,
} from "@adtrue/react";

/** Pages of the demo (relative links, like the static screens). */
type Route = "dashboard" | "list" | "detail" | "media" | "form" | "report" | "assistant" | "settings" | "";

const NAV: { href: Route; icon: IconName; label: string; section?: string; count?: number }[] = [
  { href: "dashboard", icon: "layout-dashboard", label: "Tổng quan" },
  { href: "list", icon: "device-desktop", label: "Màn hình", section: "Thiết bị" },
  { href: "detail", icon: "devices", label: "Nhóm màn hình" },
  { href: "media", icon: "photo-video", label: "Thư viện media", section: "Nội dung" },
  { href: "form", icon: "playlist", label: "Playlists", count: 12 },
  { href: "report", icon: "chart-bar", label: "Báo cáo", section: "Phân tích" },
  { href: "assistant", icon: "robot", label: "Trợ lý AI" },
];

const CRUMB: Record<Route, string> = {
  dashboard: "Tổng quan",
  list: "Màn hình",
  detail: "Nhóm màn hình",
  media: "Thư viện media",
  form: "Playlists",
  report: "Báo cáo",
  assistant: "Trợ lý AI",
  settings: "Cài đặt",
  "": "Hệ thống",
};

const CMD_ITEMS = [
  { group: "Trang", label: "Tổng quan", href: "dashboard" },
  { group: "Trang", label: "Màn hình", href: "list" },
  { group: "Trang", label: "Báo cáo lượt phát", href: "report" },
  { group: "Thao tác", label: "Tạo playlist", href: "form" },
  { group: "Thao tác", label: "Trợ lý AI", href: "assistant" },
];

/** App shell shared by every demo screen: navy sidebar, topbar, the page's <main>. */
/** `panel`: a right panel (AppShellPanel id="as-panel"); the topbar assistant button then opens it instead of the assistant page. */
export function DemoShell({ current, crumb, children, after, fit, panel }: { current: Route; crumb?: string; children: ReactNode; after?: ReactNode; fit?: boolean; panel?: ReactNode }) {
  return (
    <>
      <AppShell fit={fit}>
        <AppShellSidebar>
          <Sidebar id="at-nav" aria-label="Điều hướng chính">
            <SidebarBrand><SidebarLogo src={`${ADTRUE_UI_BASE}/brand/logo.png`} alt="AdTRUE" /><SidebarLogoMark src={`${ADTRUE_UI_BASE}/brand/logo-mark.png`} alt="AdTRUE" /></SidebarBrand>
            <SidebarNav aria-label="Menu">
              {NAV.flatMap((n) => [
                n.section ? <SidebarSection key={`s-${n.href}`}>{n.section}</SidebarSection> : null,
                <SidebarItem key={n.href} href={n.href} icon={n.icon} current={n.href === current} count={n.count}>{n.label}</SidebarItem>,
              ])}
            </SidebarNav>
            <SidebarFooter>
              <SidebarItem href="settings" icon="settings" current={current === "settings"}>Cài đặt</SidebarItem>
              <SidebarToggle />
            </SidebarFooter>
            <SidebarClose href="#">Đóng menu</SidebarClose>
          </Sidebar>
        </AppShellSidebar>
        <AppShellTopbar>
          <Topbar>
            <TopbarMenu label="Mở menu" />
            <TopbarCrumb>
              <TopbarTitle>Công ty ATT Việt Nam</TopbarTitle>
              <TopbarSep aria-hidden="true">/</TopbarSep>
              <TopbarCurrent>{crumb ?? CRUMB[current]}</TopbarCurrent>
            </TopbarCrumb>
            <TopbarSpacer />
            <TopbarSearch href="list" target="at-cmd" label="Tìm nhanh" shortcut="⌘K" />
            {panel ? <TopbarPanelToggle panel="as-panel" label="Mở trợ lý AI" icon="robot" /> : <TopbarAction href="assistant" label="Trợ lý AI" icon="robot" />}
            <ColorSchemeToggle />
            <TopbarAccount initials="DK" name="Duy Khánh" email="khanh.bui@attvietnam.vn">
              <a className="at-menu__item" role="menuitem" href="settings">Cài đặt tài khoản</a>
              <form method="get" action="login">
                <button className="at-menu__item at-menu__item--danger" role="menuitem" type="submit">
                  <Icon name="logout" size={16} />
                  Đăng xuất
                </button>
              </form>
            </TopbarAccount>
          </Topbar>
        </AppShellTopbar>
        <AppShellMain as="main" id="content">{children}</AppShellMain>
        {panel}
      </AppShell>
      {after}
      <CommandPalette id="at-cmd" searchHref="list" triggerLabel="Tìm nhanh" hideTrigger items={CMD_ITEMS} />
    </>
  );
}

export function Header({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <PageHeader>
      <PageHeaderMain>
        <PageHeaderTitle>{title}</PageHeaderTitle>
        {description != null && <PageHeaderDescription>{description}</PageHeaderDescription>}
      </PageHeaderMain>
      {actions != null && <PageHeaderActions>{actions}</PageHeaderActions>}
    </PageHeader>
  );
}

export { Icon };
