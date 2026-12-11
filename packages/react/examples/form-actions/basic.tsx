import { Button, FormActions, FormField, FormFieldControl, FormFieldLabel, Input } from "@adtrue/react";

export default function Example() {
  return (
    <form className="at-stack">
      <FormField><FormFieldLabel htmlFor="fa-1">Tên playlist</FormFieldLabel><FormFieldControl><Input id="fa-1" defaultValue="Khuyến mãi Tết" /></FormFieldControl></FormField>
      <FormActions><Button>Huỷ</Button><Button variant="filled" type="submit">Lưu</Button></FormActions>
    </form>
  );
}
