import { FormField, FormFieldControl, FormFieldError, FormFieldLabel, Input } from "@adtrue/react";

export default function Example() {
  return (
    <FormField required>
      <FormFieldLabel htmlFor="ff-2">Tên playlist</FormFieldLabel>
      <FormFieldControl><Input id="ff-2" required invalid aria-describedby="ff-2-e" /></FormFieldControl>
      <FormFieldError id="ff-2-e">Không được để trống.</FormFieldError>
    </FormField>
  );
}
