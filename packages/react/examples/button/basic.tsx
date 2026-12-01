import { Button, Stack } from "@adtrue/react";
import { Icon } from "@adtrue/icons";

export default function Example() {
  return (
    <Stack direction="row" wrap gap={2}>
      <Button variant="filled" icon={<Icon name="plus" size={16} />}>Thêm màn hình</Button>
      <Button>Xuất báo cáo</Button>
      <Button variant="subtle" color="gray">Huỷ</Button>
      <Button variant="filled" color="danger" icon={<Icon name="trash" size={16} />}>Xoá</Button>
    </Stack>
  );
}
