import { FormField, FormFieldError, Stack, SwatchPicker } from "@adtrue/react";

const COLOURS = [{ value: "1", label: "Tím", color: "var(--at-color-category-1)" }, { value: "2", label: "Xanh dương", color: "var(--at-color-category-2)" }, { value: "3", label: "Xanh ngọc", color: "var(--at-color-category-3)" }, { value: "4", label: "Xanh lá", color: "var(--at-color-category-4)" }];

export default function Example() {
  return (
    <Stack gap={4}>
      <SwatchPicker legend="Màu nhóm (đang khoá)" name="sw-off" defaultValue="2" options={COLOURS.map((o) => ({ ...o, disabled: true }))} />
      <FormField>
        <SwatchPicker legend="Màu nhóm mới" name="sw-new" required options={COLOURS} aria-describedby="sw-err" />
        <FormFieldError id="sw-err">Chọn một màu cho nhóm.</FormFieldError>
      </FormField>
      <SwatchPicker legend="Màu nhóm (chỉ đọc)" name="sw-ro" defaultValue="3" readOnly options={COLOURS} />
    </Stack>
  );
}
