import { Alert, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={2}>
      <Alert status="info" title="Bảo trì hệ thống" dismissAction="#">Từ 22:00 đến 23:00.</Alert>
      <Alert status="warning" title="Sắp hết dung lượng">Đã dùng 92% dung lượng lưu trữ.</Alert>
      <Alert status="danger" title="Không tải được video">Định dạng file không được hỗ trợ.</Alert>
      <Alert status="info" title="Banner" banner>Banner rộng hết vùng.</Alert>
    </Stack>
  );
}
