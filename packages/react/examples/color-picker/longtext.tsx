import { ColorPicker, FormField, FormFieldHint, FormFieldLabel } from "@adtrue/react";

const PRESETS = [
  { value: "#c92a2a", label: "Đỏ may mắn của bộ nhận diện Tết Nguyên Đán 2027 dành cho khách hàng bán lẻ" },
  { value: "#f59f00", label: "Vàng hoa mai theo hướng dẫn thương hiệu năm 2027" },
];

export default function Example() {
  return (
    <FormField>
      <FormFieldLabel htmlFor="cp-long" data-at-longtext="">Màu chủ đạo cho toàn bộ chiến dịch Tết Nguyên Đán 2027 trên hệ thống màn hình LED ngoài trời tại Hà Nội và TP.HCM</FormFieldLabel>
      <ColorPicker id="cp-long" name="campaign_color" defaultValue="#c92a2a" presets={PRESETS} labels={{ hex: "Mã màu chủ đạo (hex)" }} />
      <FormFieldHint>Màu này áp vào nút, viền và tiêu đề của mọi layout trong chiến dịch, kể cả layout đã duyệt trước ngày 15/01/2027.</FormFieldHint>
    </FormField>
  );
}
