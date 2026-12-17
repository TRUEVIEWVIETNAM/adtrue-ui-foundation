import { Result } from "@adtrue/react";

export default function Example() {
  return (
    <Result
      color="success"
      icon="circle-check"
      title="Đã gửi duyệt chiến dịch"
      titleAs="h2"
      titleId="rs-1"
      aria-labelledby="rs-1"
      actions={<><a className="at-btn at-btn--filled" href="#">Về danh sách chiến dịch</a><a className="at-btn" href="#">Tạo chiến dịch khác</a></>}
    >
      Chiến dịch Tết 2027 sẽ được duyệt trong 1 ngày làm việc. Bạn sẽ nhận email khi có kết quả.
    </Result>
  );
}
