import { FormField, FormFieldControl, FormFieldError, FormFieldHint, FormFieldLabel, Input } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <FormField required>
        <FormFieldLabel htmlFor="ff-2">Tên playlist</FormFieldLabel>
        <FormFieldControl><Input id="ff-2" required invalid aria-describedby="ff-2-e" /></FormFieldControl>
        <FormFieldError id="ff-2-e">Không được để trống.</FormFieldError>
      </FormField>
      <FormField>
        <FormFieldLabel htmlFor="ff-3">Tên màn hình</FormFieldLabel>
        <FormFieldControl><Input id="ff-3" data-validation="warning" aria-describedby="ff-3-h" defaultValue="LED 01" /></FormFieldControl>
        <FormFieldHint id="ff-3-h" data-validation="warning">Đã có màn hình cùng tên.</FormFieldHint>
      </FormField>
      <FormField>
        <FormFieldLabel htmlFor="ff-4">Mã màn hình</FormFieldLabel>
        <FormFieldControl><Input id="ff-4" data-validation="success" aria-describedby="ff-4-h" defaultValue="VBT-LED-01" /></FormFieldControl>
        <FormFieldHint id="ff-4-h" data-validation="success">Mã còn trống.</FormFieldHint>
      </FormField>
    </>
  );
}
