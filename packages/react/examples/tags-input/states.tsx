import { TagsInput } from "@adtrue/react";

export default function Example() {
  return (
    <>
    <div className="at-field">
      <label className="at-field__label" htmlFor="tg-2">Từ khoá</label>
      <TagsInput id="tg-2" name="keywords" defaultValue={["LED", "Ngoài trời", "Trung tâm thương mại", "Sân bay"]} />
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="tg-3">Từ khoá bắt buộc</label>
      <TagsInput id="tg-3" name="keywords-required" aria-invalid="true" aria-describedby="tg-3-error" />
      <p className="at-field__error" id="tg-3-error">Nhập ít nhất một từ khoá.</p>
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="tg-ro">Chỉ đọc</label>
      <TagsInput id="tg-ro" name="keywords-ro" defaultValue={["LED", "Ngoài trời"]} readOnly />
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="tg-dis">Đã khoá</label>
      <TagsInput id="tg-dis" name="keywords-dis" defaultValue={["LED", "Ngoài trời"]} disabled />
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="tg-busy">Đang kiểm tra từ khoá</label>
      <TagsInput id="tg-busy" name="keywords-busy" defaultValue={["LED", "Ngoài trời"]} loading />
    </div>
    </>
  );
}
