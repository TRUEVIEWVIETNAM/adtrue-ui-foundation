import { Button, Drawer } from "@adtrue/react";

export default function Example() {
  return (
    <Drawer
      inline
      titleId="dlg-inline-t"
      title="Không có JS"
      footer={<Button asChild variant="secondary"><a href="#">Quay lại</a></Button>}
    >
      <p>Trang riêng của hộp thoại hiện nó trong luồng trang.</p>
    </Drawer>
  );
}
