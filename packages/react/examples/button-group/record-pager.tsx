import { Button, ButtonGroup, DropdownMenu, MenuItem, Stack } from "@adtrue/react";
import { Icon } from "@adtrue/icons";

function Pager({ at, total }: { at: number; total: number }) {
  return (
    <Stack direction="row" align="center" gap={2}>
      <span data-at-counter="">{`${at} / ${total} lịch chờ`}</span>
      <ButtonGroup label="Chuyển lịch chờ duyệt">
        {at > 1 ? (
          <Button asChild size="sm"><a href={`?item=${at - 1}`} aria-label="Lịch trước"><Icon name="chevron-left" size={16} /></a></Button>
        ) : (
          <Button size="sm" disabled aria-label="Lịch trước"><Icon name="chevron-left" size={16} /></Button>
        )}
        <Button asChild size="sm"><a href={`?item=${at + 1}`} aria-label="Lịch sau"><Icon name="chevron-right" size={16} /></a></Button>
      </ButtonGroup>
      <DropdownMenu label="Thao tác khác" icon="dots-vertical" align="end">
        <MenuItem href="#">Mở lịch</MenuItem>
        <MenuItem href="#">Bỏ qua</MenuItem>
      </DropdownMenu>
    </Stack>
  );
}

export default function Example() {
  return (
    <>
      <Pager at={2} total={142} />
      <Pager at={1} total={142} />
    </>
  );
}
