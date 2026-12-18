import { Checkbox, ColorPicker, Fieldset, FormField, FormFieldError, FormFieldHint, FormFieldLabel } from "@adtrue/react";
import { BRAND_COLORS } from "../_shared/brand-colors";

export default function Example() {
  return (
    <div className="at-stack">
      <FormField>
        <FormFieldLabel htmlFor="cp-ro">Màu thương hiệu (chỉ xem)</FormFieldLabel>
        <ColorPicker id="cp-ro" name="brand_color_ro" defaultValue="#0e7490" presets={BRAND_COLORS} readOnly />
      </FormField>
      <FormField>
        <FormFieldLabel htmlFor="cp-off">Màu nền thẻ (đang khoá)</FormFieldLabel>
        <ColorPicker id="cp-off" name="card_color" defaultValue="#c92a2a" presets={BRAND_COLORS} size="sm" disabled />
        <FormFieldHint>Gói Cơ bản dùng màu nền mặc định.</FormFieldHint>
      </FormField>
      <FormField>
        <FormFieldLabel htmlFor="cp-err">Màu chữ tiêu đề</FormFieldLabel>
        <ColorPicker id="cp-err" name="title_color" defaultValue="#ffffff" size="lg" invalid aria-describedby="cp-err-msg" />
        <FormFieldError id="cp-err-msg">Màu trùng màu nền của layout.</FormFieldError>
      </FormField>
      <Fieldset legend="Màu viền khung phát">
        <Checkbox name="custom_border" value="1" label="Dùng màu riêng" />
        <ColorPicker aria-label="Màu viền khung phát" name="border_color" defaultValue="#5b3cc4" labels={{ hex: "Mã màu viền (hex)" }} />
      </Fieldset>
    </div>
  );
}
