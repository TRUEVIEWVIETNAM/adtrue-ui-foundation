import { Button, Stack } from "@adtrue/react";
import { Icon } from "@adtrue/icons";

export default function Example() {
  return (
    <Stack direction="row" wrap gap={2}>
      <Button variant="primary" icon={<Icon name="add" size={16} />}>Thêm màn hình</Button>
      <Button variant="secondary">Xuất báo cáo</Button>
      <Button variant="ghost">Huỷ</Button>
      <Button variant="danger" icon={<Icon name="delete" size={16} />}>Xoá</Button>
    </Stack>
  );
}
