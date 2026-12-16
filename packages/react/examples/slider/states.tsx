import { FormField, FormFieldError, FormFieldLabel, Slider, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={4}>
      <Slider aria-label="Khoá" disabled defaultValue={30} />
      <Slider aria-label="Âm lượng (chỉ đọc)" readOnly defaultValue={60} />
      <FormField>
        <FormFieldLabel htmlFor="sl-inv">Tỷ lệ chia ngân sách</FormFieldLabel>
        <Slider id="sl-inv" invalid aria-describedby="sl-err" defaultValue={95} />
        <FormFieldError id="sl-err">Tỷ lệ không được vượt 90%.</FormFieldError>
      </FormField>
    </Stack>
  );
}
