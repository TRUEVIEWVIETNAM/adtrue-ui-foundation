import { TagsInput } from "@adtrue/react";

export default function Example() {
  return (
    <div className="at-field">
      <label className="at-field__label" htmlFor="tg-2">Từ khoá</label>
      <TagsInput id="tg-2" name="keywords" defaultValue={["LED", "Ngoài trời", "Trung tâm thương mại", "Sân bay"]} />
    </div>
  );
}
