import { Button, DialogClose, DialogTrigger, Drawer } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <DialogTrigger target="dlg-3" variant="filled">Mở</DialogTrigger>
      <Drawer
        id="dlg-3"
        title={<span data-at-longtext="">Chi tiết</span>}
        closeLabel="Đóng"
        footer={<><DialogClose>Huỷ</DialogClose><Button variant="filled">Lưu</Button></>}
      >
        <p>Chi tiết màn hình LED 01.</p>
      </Drawer>
    </>
  );
}
