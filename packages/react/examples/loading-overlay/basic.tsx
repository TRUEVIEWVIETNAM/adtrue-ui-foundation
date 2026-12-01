import { LoadingOverlay } from "@adtrue/react";

export default function Example() {
  return (
    <LoadingOverlay visible className="at-card">
      <div className="at-card__body">
        <p>Doanh thu tháng 12</p>
        <p>1.240.000.000 đ</p>
      </div>
    </LoadingOverlay>
  );
}
