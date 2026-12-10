import { ColorSchemeToggle, Topbar, TopbarAction, TopbarSpacer, TopbarTitle } from "@adtrue/react";

export default function Example() {
  return (
    <Topbar>
      <TopbarTitle data-at-longtext="">Công ty ATT Việt Nam</TopbarTitle>
      <TopbarSpacer />
      <ColorSchemeToggle />
      <TopbarAction href="#" label="Tài khoản" icon="user" />
    </Topbar>
  );
}
