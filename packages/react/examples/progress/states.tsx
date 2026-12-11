import { Progress, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={3}>
      <Progress value={100} aria-label="Xong" />
      <Progress value={5} aria-label="Mới bắt đầu" />
      <Progress value={98} color="success" aria-label="Tỉ lệ phát đúng lịch 98%" />
      <Progress value={92} color="warning" aria-label="Tỉ lệ phát đúng lịch 92%" />
      <Progress value={40} color="danger" aria-label="Lỗi mất kết nối 40%" />
      <Progress value={60} color="info" aria-label="Đang đồng bộ 60%" />
    </Stack>
  );
}
