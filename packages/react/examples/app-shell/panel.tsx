import {
  AppShell,
  AppShellMain,
  AppShellPanel,
  AppShellSidebar,
  AppShellTopbar,
  DescriptionList,
  DescriptionDetail,
  DescriptionRow,
  DescriptionTerm,
  Link,
  Topbar,
  TopbarAction,
  TopbarMenu,
  TopbarPanelToggle,
  TopbarSpacer,
  TopbarTitle,
} from "@adtrue/react";
import { DemoPageHeader, DemoSidebar } from "../_shared/layout";

export default function Example() {
  return (
    <AppShell>
      <AppShellSidebar><DemoSidebar /></AppShellSidebar>
      <AppShellTopbar>
        <Topbar>
          <TopbarMenu label="Mở menu" />
          <TopbarTitle data-at-longtext="">Công ty ATT Việt Nam</TopbarTitle>
          <TopbarSpacer />
          <TopbarPanelToggle panel="at-panel" label="Chi tiết màn hình" icon="info-circle" />
          <TopbarAction href="#" label="Tài khoản" icon="user" />
        </Topbar>
      </AppShellTopbar>
      <AppShellMain><DemoPageHeader /></AppShellMain>
      <AppShellPanel id="at-panel" title="LED-HN-001" closeLabel="Đóng chi tiết màn hình">
        <DescriptionList>
          <DescriptionRow><DescriptionTerm>Vị trí</DescriptionTerm><DescriptionDetail data-at-longtext="">Vincom Bà Triệu, tầng 1, sảnh chính</DescriptionDetail></DescriptionRow>
          <DescriptionRow><DescriptionTerm>Độ phân giải</DescriptionTerm><DescriptionDetail>1920 × 1080</DescriptionDetail></DescriptionRow>
          <DescriptionRow><DescriptionTerm>Playlist</DescriptionTerm><DescriptionDetail>Khuyến mãi Tết</DescriptionDetail></DescriptionRow>
        </DescriptionList>
        <p><Link href="#">Mở trang màn hình</Link></p>
      </AppShellPanel>
    </AppShell>
  );
}
