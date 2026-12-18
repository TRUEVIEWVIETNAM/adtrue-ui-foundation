import { AppShell, AppShellMain, BackToTop, BottomNav, BottomNavItem, PageHeader, PageHeaderMain, PageHeaderTitle, Prose } from "@adtrue/react";

export default function Example() {
  return (
    <AppShell bottomNav>
      <AppShellMain>
        <PageHeader><PageHeaderMain><PageHeaderTitle id="bt-top" tabIndex={-1}>Báo cáo</PageHeaderTitle></PageHeaderMain></PageHeader>
        <Prose>{Array.from({ length: 30 }, (_, i) => <p key={i}>Dòng báo cáo {i + 1} của trang.</p>)}</Prose>
      </AppShellMain>
      <BackToTop target="bt-top" visible />
      <BottomNav aria-label="Điều hướng chính">
        <BottomNavItem href="#" icon="layout-dashboard" current>Tổng quan</BottomNavItem>
        <BottomNavItem href="#" icon="chart-bar">Báo cáo</BottomNavItem>
      </BottomNav>
    </AppShell>
  );
}
