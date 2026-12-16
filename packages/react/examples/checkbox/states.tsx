import { Checkbox, FormField, FormFieldError, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={4}>
      <Stack gap={2}>
        <Checkbox label="Chưa chọn" />
        <Checkbox label="Đã chọn" defaultChecked />
        <Checkbox label="Không khả dụng" disabled />
      </Stack>
      <Stack gap={2}>
        <Checkbox label="Chỉ đọc, đã chọn" readOnly defaultChecked />
        <Checkbox label="Chỉ đọc, chưa chọn" readOnly />
      </Stack>
      <FormField>
        <Checkbox label="Tôi đồng ý với điều khoản sử dụng" invalid aria-describedby="cb-err" required />
        <FormFieldError id="cb-err">Cần đồng ý điều khoản để tiếp tục.</FormFieldError>
      </FormField>
    </Stack>
  );
}
