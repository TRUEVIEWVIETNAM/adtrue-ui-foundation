import { NumberInput } from "@adtrue/react";

export default function Example() {
  return (
    <div className="at-field">
      <label className="at-field__label" htmlFor="ni-4" data-at-longtext="">Số lượt phát tối đa cho mỗi màn hình trong một ngày ở tất cả các điểm</label>
      <NumberInput id="ni-4" aria-describedby="ni-4-h" min={0} defaultValue={123456789012} />
      <p className="at-field__hint" id="ni-4-h">Giới hạn được áp dụng cho từng màn hình riêng lẻ, không cộng dồn theo nhóm.</p>
    </div>
  );
}
