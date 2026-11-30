import { Select } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <Select aria-label="Lỗi" invalid>
        <option>Chưa chọn</option>
      </Select>
      <Select size="sm" aria-label="Khoá" disabled>
        <option>Khoá</option>
      </Select>
    </>
  );
}
