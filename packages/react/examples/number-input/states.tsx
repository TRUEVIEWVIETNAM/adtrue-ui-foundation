import { NumberInput } from "@adtrue/react";

export default function Example() {
  return (
    <>
    <div className="at-field">
      <label className="at-field__label" htmlFor="ni-2">Ngân sách (triệu đồng)</label>
      <NumberInput id="ni-2" name="budget" min={0} step={0.5} defaultValue={2.5} />
    </div>
    <div className="at-field">
      <label className="at-field__label" htmlFor="ni-3">Đã khoá</label>
      <NumberInput id="ni-3" defaultValue={10} disabled />
    </div>
    </>
  );
}
