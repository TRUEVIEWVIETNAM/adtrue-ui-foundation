import { Toast, Toaster } from "@adtrue/react";

export default function Example() {
  return (
    <Toaster>
      <Toast status="info">Đang đồng bộ</Toast>
      <Toast status="danger">Không tải được video</Toast>
    </Toaster>
  );
}
