import { TagsInput } from "@adtrue/react";

export default function Example() {
  return (
    <form>
    <div className="at-field">
      <label className="at-field__label" htmlFor="tg-1">Khu vực</label>
      <TagsInput id="tg-1" aria-describedby="tg-1-h" name="regions" defaultValue={["Hà Nội"]} placeholder="Gõ rồi Enter" />
      <p className="at-field__hint" id="tg-1-h">Ngăn cách bằng dấu phẩy.</p>
    </div>
    </form>
  );
}
