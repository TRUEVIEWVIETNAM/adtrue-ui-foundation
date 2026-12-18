import { ColorPicker, FormField, FormFieldHint, FormFieldLabel } from "@adtrue/react";
import { BRAND_COLORS } from "../_shared/brand-colors";

export default function Example() {
  return (
    <form className="at-stack" action="#" method="post">
      <FormField>
        <FormFieldLabel htmlFor="cp-brand">Màu thương hiệu</FormFieldLabel>
        <ColorPicker id="cp-brand" name="brand_color" defaultValue="#5b3cc4" presets={BRAND_COLORS} labels={{ hex: "Mã màu thương hiệu (hex)" }} />
        <FormFieldHint>Dùng cho nút và tiêu đề trên màn hình quảng cáo của khách hàng.</FormFieldHint>
      </FormField>
      <FormField>
        <FormFieldLabel htmlFor="cp-text">Màu chữ trên layout</FormFieldLabel>
        <ColorPicker id="cp-text" name="layout_text_color" defaultValue="#1b1440" contrastWith="#ffffff" labels={{ hex: "Mã màu chữ (hex)" }} />
        <FormFieldHint>Nền của layout là màu trắng.</FormFieldHint>
      </FormField>
    </form>
  );
}
