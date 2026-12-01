import { DropdownMenu, MenuItem } from "@adtrue/react";

declare global {
  interface Window { __selected: string[] }
}

export default function Fixture() {
  window.__selected ??= [];
  return (
    <DropdownMenu label="Thao tác">
      <MenuItem icon="pencil" onSelect={() => window.__selected.push("edit")}>Sửa</MenuItem>
    </DropdownMenu>
  );
}
