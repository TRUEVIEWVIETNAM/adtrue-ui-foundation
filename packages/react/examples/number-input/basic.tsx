import { NumberInput } from "@adtrue/react";

export default function Example() {
  return (
    <form>
    <div className="at-field">
      <label className="at-field__label" htmlFor="ni-1">Số lượt phát / giờ</label>
      <NumberInput id="ni-1" name="plays" min={1} max={60} step={1} defaultValue={12} />
    </div>
    </form>
  );
}
