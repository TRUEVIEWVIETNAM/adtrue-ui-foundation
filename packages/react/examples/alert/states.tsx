import { Alert, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={2}>
      <Alert color="info" title="Bảo trì hệ thống" dismissAction="#">Từ 22:00 đến 23:00.</Alert>
      <Alert color="warning" title="Sắp hết dung lượng">Đã dùng 92% dung lượng lưu trữ.</Alert>
      <Alert color="danger" title="Không tải được video">Định dạng file không được hỗ trợ.</Alert>
      <Alert color="info" title="Banner" banner>Banner rộng hết vùng.</Alert>
    </Stack>
  );
}
