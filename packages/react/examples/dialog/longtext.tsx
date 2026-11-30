import { Button, Dialog, DialogClose, DialogTrigger } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <DialogTrigger target="dlg-3" variant="primary">Mở</DialogTrigger>
      <Dialog
        id="dlg-3"
        title={<span data-at-longtext="">Tiêu đề</span>}
        closeLabel="Đóng"
        footer={<><DialogClose variant="secondary">Huỷ</DialogClose><Button variant="primary">Lưu</Button></>}
      >
        <p>Playlist sẽ phát trên 12 màn hình đã chọn.</p>
      </Dialog>
    </>
  );
}
