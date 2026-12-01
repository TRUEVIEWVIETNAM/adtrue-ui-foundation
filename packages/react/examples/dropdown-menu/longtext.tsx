import { DropdownMenu, MenuItem, MenuLabel, MenuSeparator } from "@adtrue/react";

export default function Example() {
  return (
    <DropdownMenu label="Thao tác với màn hình">
      <MenuLabel>Màn hình</MenuLabel>
      <MenuItem href="#" icon="pencil">Sửa</MenuItem>
      <MenuItem href="#" icon="download">Tải nhật ký</MenuItem>
      <MenuSeparator />
      <MenuItem danger icon="trash"><span data-at-longtext="">Xoá</span></MenuItem>
    </DropdownMenu>
  );
}
