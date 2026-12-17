import { Link } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <p><Link href="#">Xem tất cả chiến dịch</Link></p>
      <p><Link href="#" icon="download">Tải mẫu CSV</Link></p>
      <p>Màn hình mất kết nối quá 15 phút sẽ được báo qua email. <Link href="#" inline>Đổi cách nhận thông báo</Link>.</p>
      <p><Link href="#" dimmed>Cập nhật lúc 14:30 bởi Minh Anh</Link></p>
    </>
  );
}
