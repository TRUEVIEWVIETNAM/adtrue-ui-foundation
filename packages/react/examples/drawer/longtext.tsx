import { Button, DialogClose, DialogTrigger, Drawer } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <DialogTrigger target="dlg-3" variant="primary">Mở</DialogTrigger>
      <Drawer
        id="dlg-3"
        title={<span data-at-longtext="">Chi tiết</span>}
        closeLabel="Đóng"
        footer={<><DialogClose variant="secondary">Huỷ</DialogClose><Button variant="primary">Lưu</Button></>}
      >
        <p>Chi tiết màn hình LED 01.</p>
      </Drawer>
    </>
  );
}
