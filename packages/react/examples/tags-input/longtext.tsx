import { TagsInput } from "@adtrue/react";

export default function Example() {
  return (
    <div className="at-field">
      <label className="at-field__label" htmlFor="tg-3" data-at-longtext="">Nhãn</label>
      <TagsInput id="tg-3" defaultValue={["Chiến dịch khuyến mãi cuối năm cho toàn bộ hệ thống siêu thị khu vực phía Bắc", "Tết"]} />
    </div>
  );
}
