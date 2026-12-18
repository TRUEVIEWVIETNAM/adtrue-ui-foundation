import { Result } from "@adtrue/react";

const home = <a className="at-btn at-btn--filled" href="#">Về trang tổng quan</a>;

export default function Example() {
  return (
    <>
      <Result code={403} title="Bạn không có quyền xem trang này" titleId="rs-403" aria-labelledby="rs-403" actions={home}>
        Liên hệ quản trị viên công ty để được cấp quyền.
      </Result>
      <Result code={404} title="Không tìm thấy trang" titleId="rs-404" aria-labelledby="rs-404" actions={home}>
        Đường dẫn có thể đã thay đổi hoặc trang đã bị xoá.
      </Result>
      <Result code={500} title="Hệ thống đang gặp sự cố" titleId="rs-500" aria-labelledby="rs-500" actions={<><a className="at-btn at-btn--filled" href="#">Thử lại</a><a className="at-btn" href="#">Về trang tổng quan</a></>}>
        Vui lòng thử lại sau ít phút.
      </Result>
    </>
  );
}
