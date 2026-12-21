import { FormField, FormFieldError, RangeSlider, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={4}>
      <RangeSlider legend="Đã khoá" min={0} max={100} defaultValue={[20, 80]} disabled />
      <RangeSlider legend="Khoảng giá (chỉ đọc)" min={0} max={100} defaultValue={[30, 70]} readOnly />
      <FormField>
        <RangeSlider legend="Độ tuổi" min={0} max={100} defaultValue={[10, 90]} invalid aria-describedby="rs-err" />
        <FormFieldError id="rs-err">Độ tuổi tối thiểu là 18.</FormFieldError>
      </FormField>
    </Stack>
  );
}
