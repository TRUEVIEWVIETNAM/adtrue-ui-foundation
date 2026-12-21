import { Icon } from "@adtrue/icons";
import { DropdownMenu, MenuItem, MenuLabel, MenuSeparator } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <DropdownMenu label="Mở sẵn" defaultOpen>
        <MenuLabel>Màn hình</MenuLabel>
        <MenuItem href="#" icon="pencil">Sửa</MenuItem>
        <MenuItem href="#" icon="download">Tải nhật ký</MenuItem>
        <MenuSeparator />
        <MenuItem danger icon="trash">Xoá màn hình</MenuItem>
      </DropdownMenu>
      <DropdownMenu label="Cột hiển thị" defaultOpen>
        <MenuItem role="menuitemcheckbox" aria-checked="true">Tên màn hình<Icon name="check" size={16} className="at-menu__check" /></MenuItem>
        <MenuItem role="menuitemcheckbox" aria-checked="false">Vị trí<Icon name="check" size={16} className="at-menu__check" /></MenuItem>
        <MenuItem role="menuitemcheckbox" aria-checked="true" aria-disabled="true">Mã màn hình (bắt buộc)<Icon name="check" size={16} className="at-menu__check" /></MenuItem>
        <MenuItem aria-disabled="true">Xuất CSV (cần quyền)</MenuItem>
      </DropdownMenu>
    </>
  );
}
