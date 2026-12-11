import { Button, FormActions, FormField, FormFieldControl, FormFieldLabel, Input } from "@adtrue/react";

export default function Example() {
  return (
    <form className="at-stack">
      <FormField><FormFieldLabel htmlFor="fa-10">Tên lịch</FormFieldLabel><FormFieldControl><Input id="fa-10" defaultValue="Lịch Tết 2027" /></FormFieldControl></FormField>
      <FormField><FormFieldLabel htmlFor="fa-11">Playlist</FormFieldLabel><FormFieldControl><Input id="fa-11" defaultValue="Khuyến mãi Tết" /></FormFieldControl></FormField>
      <FormField><FormFieldLabel htmlFor="fa-12">Ngày bắt đầu</FormFieldLabel><FormFieldControl><Input id="fa-12" defaultValue="01/01/2027" /></FormFieldControl></FormField>
      <FormField><FormFieldLabel htmlFor="fa-13">Ngày kết thúc</FormFieldLabel><FormFieldControl><Input id="fa-13" defaultValue="15/02/2027" /></FormFieldControl></FormField>
      <FormField><FormFieldLabel htmlFor="fa-14">Giờ bắt đầu</FormFieldLabel><FormFieldControl><Input id="fa-14" defaultValue="06:00" /></FormFieldControl></FormField>
      <FormField><FormFieldLabel htmlFor="fa-15">Giờ kết thúc</FormFieldLabel><FormFieldControl><Input id="fa-15" defaultValue="22:00" /></FormFieldControl></FormField>
      <FormField><FormFieldLabel htmlFor="fa-16">Lặp lại</FormFieldLabel><FormFieldControl><Input id="fa-16" defaultValue="Hằng ngày" /></FormFieldControl></FormField>
      <FormField><FormFieldLabel htmlFor="fa-17">Khu vực</FormFieldLabel><FormFieldControl><Input id="fa-17" defaultValue="Hà Nội" /></FormFieldControl></FormField>
      <FormField><FormFieldLabel htmlFor="fa-18">Nhóm màn hình</FormFieldLabel><FormFieldControl><Input id="fa-18" defaultValue="LED ngoài trời" /></FormFieldControl></FormField>
      <FormField><FormFieldLabel htmlFor="fa-19">Độ ưu tiên</FormFieldLabel><FormFieldControl><Input id="fa-19" defaultValue="Cao" /></FormFieldControl></FormField>
      <FormField><FormFieldLabel htmlFor="fa-20">Người duyệt</FormFieldLabel><FormFieldControl><Input id="fa-20" defaultValue="Nguyễn Văn An" /></FormFieldControl></FormField>
      <FormField><FormFieldLabel htmlFor="fa-21">Ghi chú</FormFieldLabel><FormFieldControl><Input id="fa-21" defaultValue="Ưu tiên giờ cao điểm" /></FormFieldControl></FormField>
      <FormActions sticky><Button>Huỷ</Button><Button variant="filled" type="submit">Lưu lịch</Button></FormActions>
    </form>
  );
}
