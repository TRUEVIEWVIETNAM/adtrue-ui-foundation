import { Button, ErrorPage } from "@adtrue/react";

export default function Example() {
  return (
    <ErrorPage code={404} title={<span data-at-longtext="">Lỗi</span>} description="Mô tả." actions={<Button asChild variant="primary"><a href="#">Về trang tổng quan</a></Button>} />
  );
}
