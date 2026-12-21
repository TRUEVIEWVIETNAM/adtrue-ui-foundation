import { Link } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <p><Link href="#">Xem lịch phát</Link></p>
      <p><Link href="#" dimmed>Xem lịch sử</Link></p>
      <p>Lịch đã khoá vì chiến dịch đang chạy. <Link href="#" inline>Xem chiến dịch</Link>.</p>
      <p><Link disabled tabIndex={0}>Xuất báo cáo (cần quyền quản trị)</Link></p>
    </>
  );
}
