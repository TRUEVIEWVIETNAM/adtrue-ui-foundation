import { Button, DialogClose, DialogTrigger, Drawer } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <DialogTrigger target="dlg-1" variant="primary">Mở</DialogTrigger>
      <Drawer
        id="dlg-1"
        title="Màn hình LED 01"
        closeLabel="Đóng"
        footer={<><DialogClose variant="secondary">Huỷ</DialogClose><Button variant="primary">Lưu</Button></>}
      >
        <p>Chi tiết màn hình LED 01.</p>
      </Drawer>
    </>
  );
}
