import { Icon } from "@adtrue/icons";
import { ColorSchemeToggle, MenuItem, Topbar, TopbarAccount, TopbarAction, TopbarCrumb, TopbarCurrent, TopbarMenu, TopbarSearch, TopbarSep, TopbarSpacer, TopbarTitle } from "@adtrue/react";

export default function Example() {
  return (
    <Topbar>
      <TopbarMenu label="Mở menu" />
      <TopbarCrumb>
        <TopbarTitle>Công ty ATT Việt Nam</TopbarTitle>
        <TopbarSep aria-hidden="true">/</TopbarSep>
        <TopbarCurrent aria-current="page">Màn hình</TopbarCurrent>
      </TopbarCrumb>
      <TopbarSpacer />
      <TopbarSearch href="#" label="Tìm nhanh" shortcut="⌘K" />
      <TopbarAction href="#" label="Trợ lý AI" icon="robot" />
      <ColorSchemeToggle />
      <TopbarAccount initials="DK" name="Duy Khánh" email="khanh.bui@attvietnam.vn">
        <MenuItem href="#">Cài đặt tài khoản</MenuItem>
        <form method="post" action="/logout">
          <button className="at-menu__item at-menu__item--danger" role="menuitem" type="submit">
            <Icon name="logout" size={16} />
            Đăng xuất
          </button>
        </form>
      </TopbarAccount>
    </Topbar>
  );
}
