import { LoadingOverlay } from "@adtrue/react";

export default function Example() {
  return (
    <LoadingOverlay visible={false} className="at-card">
      <div className="at-card__body">
        <p>Đã tải xong: lớp phủ ẩn khi không có aria-busy.</p>
      </div>
    </LoadingOverlay>
  );
}
