import { Button, Dialog, DialogClose, DialogTrigger } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <DialogTrigger target="dlg-1" variant="filled">Mở</DialogTrigger>
      <Dialog
        id="dlg-1"
        title="Lên lịch phát"
        closeLabel="Đóng"
        footer={<><DialogClose>Huỷ</DialogClose><Button variant="filled">Lưu</Button></>}
      >
        <p>Playlist sẽ phát trên 12 màn hình đã chọn.</p>
      </Dialog>
    </>
  );
}
