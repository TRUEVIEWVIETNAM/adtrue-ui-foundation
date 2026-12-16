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
      <Select aria-label="Chỉ đọc" aria-readonly="true">
        <option>Hà Nội</option>
      </Select>
      <Select aria-label="Cảnh báo" data-validation="warning">
        <option>Gói cũ</option>
      </Select>
      <Select aria-label="Hợp lệ" data-validation="success">
        <option>Gói mới</option>
      </Select>
    </>
  );
}
