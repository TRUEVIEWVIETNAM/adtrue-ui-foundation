import { FormField, FormFieldControl, FormFieldLabel, Input } from "@adtrue/react";

export default function Example() {
  return (
    <FormField>
      <FormFieldLabel htmlFor="ff-3" data-at-longtext="">Tên</FormFieldLabel>
      <FormFieldControl><Input id="ff-3" /></FormFieldControl>
    </FormField>
  );
}
