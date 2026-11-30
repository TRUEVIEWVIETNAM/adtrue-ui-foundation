import { Button, ErrorPage } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <ErrorPage code={403} title="Bạn không có quyền xem trang này" description="Liên hệ quản trị viên công ty." actions={<Button asChild variant="primary"><a href="#">Về trang tổng quan</a></Button>} />
      <ErrorPage code={500} title="Hệ thống đang gặp sự cố" description="Vui lòng thử lại sau ít phút." actions={<Button asChild variant="primary"><a href="#">Về trang tổng quan</a></Button>} />
    </>
  );
}
