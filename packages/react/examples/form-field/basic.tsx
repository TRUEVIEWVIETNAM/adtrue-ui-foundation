import { FormField, FormFieldControl, FormFieldHint, FormFieldLabel, Input } from "@adtrue/react";

export default function Example() {
  return (
    <FormField>
      <FormFieldLabel htmlFor="ff-1">Tên playlist</FormFieldLabel>
      <FormFieldControl><Input id="ff-1" aria-describedby="ff-1-h" /></FormFieldControl>
      <FormFieldHint id="ff-1-h">Tối đa 80 ký tự.</FormFieldHint>
    </FormField>
  );
}
