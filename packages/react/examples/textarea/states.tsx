import { Textarea } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <Textarea aria-label="Lỗi" invalid defaultValue="Quá ngắn" />
      <Textarea aria-label="Khoá" disabled defaultValue="Không sửa được" />
      <Textarea aria-label="Chỉ đọc" readOnly defaultValue="Ghi chú đã duyệt, không sửa được." />
      <Textarea aria-label="Cảnh báo" data-validation="warning" defaultValue="Hơi dài" />
      <Textarea aria-label="Hợp lệ" data-validation="success" defaultValue="Đã kiểm tra" />
    </>
  );
}
