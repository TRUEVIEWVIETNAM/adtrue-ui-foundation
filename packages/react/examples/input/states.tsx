import { Input, Stack } from "@adtrue/react";
import { Icon } from "@adtrue/icons";

export default function Example() {
  return (
    <Stack gap={2}>
      <Input aria-label="Lỗi" invalid defaultValue="LED" />
      <Input aria-label="Không sửa được" disabled defaultValue="Khoá" />
      <Input prefix={<Icon name="search" size={16} />} aria-label="Tìm" placeholder="Tìm" />
      <Input suffix="giây" aria-label="Thời lượng" defaultValue="15" />
      <Input size="sm" aria-label="Nhỏ" placeholder="Nhỏ" />
      <Input size="lg" aria-label="Lớn" placeholder="Lớn" />
      <Input aria-label="Chỉ đọc" readOnly defaultValue="LED 01 · Vincom Bà Triệu" />
      <Input aria-label="Khoá, chỉ đọc" readOnly disabled defaultValue="Khoá" />
      <Input aria-label="Cảnh báo" data-validation="warning" defaultValue="Trùng tên" />
      <Input aria-label="Hợp lệ" data-validation="success" defaultValue="LED-01" />
    </Stack>
  );
}
