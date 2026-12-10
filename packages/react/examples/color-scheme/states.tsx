import { ColorSchemeToggle, Topbar, TopbarAction, TopbarSpacer, TopbarTitle } from "@adtrue/react";

export default function Example() {
  return (
    <Topbar>
      <TopbarTitle>Công ty ATT Việt Nam</TopbarTitle>
      <TopbarSpacer />
      <ColorSchemeToggle defaultOpen />
      <TopbarAction href="#" label="Tài khoản" icon="user" />
    </Topbar>
  );
}
