import { Button, DialogClose, DialogTrigger, Drawer } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <DialogTrigger target="dlg-1" variant="filled">Mở</DialogTrigger>
      <Drawer
        id="dlg-1"
        title="Màn hình LED 01"
        closeLabel="Đóng"
        footer={<><DialogClose>Huỷ</DialogClose><Button variant="filled">Lưu</Button></>}
      >
        <p>Chi tiết màn hình LED 01.</p>
      </Drawer>
    </>
  );
}
