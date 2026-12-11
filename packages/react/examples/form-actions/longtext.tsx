import { Button, FormActions, FormField, FormFieldControl, FormFieldLabel, Input } from "@adtrue/react";

export default function Example() {
  return (
    <form className="at-stack">
      <FormField><FormFieldLabel htmlFor="fa-30">Tên playlist</FormFieldLabel><FormFieldControl><Input id="fa-30" defaultValue="Khuyến mãi Tết" /></FormFieldControl></FormField>
      <FormActions><Button>Huỷ và quay lại danh sách</Button><Button variant="filled" type="submit" data-at-longtext="">Lưu và gửi duyệt cho quản lý khu vực</Button></FormActions>
    </form>
  );
}
