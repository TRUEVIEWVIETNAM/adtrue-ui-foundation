import { FormField, FormFieldError, Stack, Switch } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={4}>
      <Stack gap={2}>
        <Switch label="Tắt" />
        <Switch label="Bật" defaultChecked />
        <Switch label="Không khả dụng" disabled />
      </Stack>
      <Stack gap={2}>
        <Switch label="Chỉ đọc, đang bật" readOnly defaultChecked />
        <Switch label="Chỉ đọc, đang tắt" readOnly />
      </Stack>
      <FormField>
        <Switch label="Bật xác thực hai lớp" invalid aria-describedby="sw-inv-err" />
        <FormFieldError id="sw-inv-err">Tài khoản quản trị phải bật xác thực hai lớp.</FormFieldError>
      </FormField>
    </Stack>
  );
}
