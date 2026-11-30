import { DropdownMenu, MenuItem, MenuLabel, MenuSeparator } from "@adtrue/react";

export default function Example() {
  return (
    <DropdownMenu label="Mở sẵn" defaultOpen>
      <MenuLabel>Màn hình</MenuLabel>
      <MenuItem href="#" icon="edit">Sửa</MenuItem>
      <MenuItem href="#" icon="download">Tải nhật ký</MenuItem>
      <MenuSeparator />
      <MenuItem danger icon="delete">Xoá màn hình</MenuItem>
    </DropdownMenu>
  );
}
