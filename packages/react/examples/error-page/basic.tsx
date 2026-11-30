import { Button, ErrorPage } from "@adtrue/react";

export default function Example() {
  return (
    <ErrorPage code={404} title="Không tìm thấy trang" description="Đường dẫn có thể đã thay đổi." actions={<Button asChild variant="primary"><a href="#">Về trang tổng quan</a></Button>} />
  );
}
