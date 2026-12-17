import { Result } from "@adtrue/react";

export default function Example() {
  return (
    <Result
      color="success"
      icon="circle-check"
      title={<span data-at-longtext="">Đã gửi duyệt chiến dịch</span>}
      titleAs="h2"
      titleId="rs-long"
      aria-labelledby="rs-long"
      actions={<a className="at-btn at-btn--filled" href="#">Về danh sách chiến dịch</a>}
    >
      <span data-at-longtext="">Chiến dịch sẽ được duyệt trong 1 ngày làm việc.</span>
    </Result>
  );
}
