import { LoadingOverlay } from "@adtrue/react";

export default function Example() {
  return (
    <LoadingOverlay visible className="at-card">
      <div className="at-card__body">
        <p data-at-longtext="">Báo cáo doanh thu theo từng màn hình trong toàn bộ hệ thống khu vực miền Bắc</p>
      </div>
    </LoadingOverlay>
  );
}
