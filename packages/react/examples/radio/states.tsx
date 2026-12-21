import { FormField, FormFieldError, Radio, RadioGroup, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={4}>
      <RadioGroup legend="Trạng thái">
        <Radio label="Khả dụng" name="o2" defaultChecked />
        <Radio label="Không khả dụng" name="o2" disabled />
      </RadioGroup>
      <RadioGroup legend="Hướng hiển thị (chỉ đọc)" readOnly>
        <Radio label="Ngang" name="ro-dir" defaultChecked />
        <Radio label="Dọc" name="ro-dir" />
      </RadioGroup>
      <FormField>
        <RadioGroup legend="Hình thức thanh toán" invalid aria-describedby="rd-err">
          <Radio label="Chuyển khoản" name="pay" required />
          <Radio label="Thẻ tín dụng" name="pay" />
        </RadioGroup>
        <FormFieldError id="rd-err">Chọn một hình thức thanh toán.</FormFieldError>
      </FormField>
    </Stack>
  );
}
