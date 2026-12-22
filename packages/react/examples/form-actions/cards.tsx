import { Button, Card, CardBody, CardHeader, CardTitle, FormActions, FormField, FormFieldControl, FormFieldLabel, Input } from "@adtrue/react";

export default function Example() {
  return (
    <form className="at-stack at-stack--gap-4">
      <Card aria-labelledby="fa-c1">
        <CardHeader><CardTitle id="fa-c1">Phát nội dung</CardTitle></CardHeader>
        <CardBody className="at-stack at-stack--gap-4">
          <FormField><FormFieldLabel htmlFor="fa-40">Playlist mặc định</FormFieldLabel><FormFieldControl><Input id="fa-40" defaultValue="Khuyến mãi Tết" /></FormFieldControl></FormField>
          <FormField><FormFieldLabel htmlFor="fa-41">Thời lượng mỗi ảnh (giây)</FormFieldLabel><FormFieldControl><Input id="fa-41" defaultValue="10" /></FormFieldControl></FormField>
        </CardBody>
      </Card>
      <Card aria-labelledby="fa-c2">
        <CardHeader><CardTitle id="fa-c2">Kết nối</CardTitle></CardHeader>
        <CardBody className="at-stack at-stack--gap-4">
          <FormField><FormFieldLabel htmlFor="fa-42">Địa chỉ máy chủ</FormFieldLabel><FormFieldControl><Input id="fa-42" defaultValue="player.adtrue.vn" /></FormFieldControl></FormField>
          <FormField><FormFieldLabel htmlFor="fa-43">Chu kỳ đồng bộ (phút)</FormFieldLabel><FormFieldControl><Input id="fa-43" defaultValue="15" /></FormFieldControl></FormField>
        </CardBody>
      </Card>
      <Card aria-labelledby="fa-c3">
        <CardHeader><CardTitle id="fa-c3">Báo cáo</CardTitle></CardHeader>
        <CardBody className="at-stack at-stack--gap-4">
          <FormField><FormFieldLabel htmlFor="fa-44">Email nhận báo cáo</FormFieldLabel><FormFieldControl><Input id="fa-44" defaultValue="vanhanh@congty.vn" /></FormFieldControl></FormField>
          <FormField><FormFieldLabel htmlFor="fa-45">Giờ gửi</FormFieldLabel><FormFieldControl><Input id="fa-45" defaultValue="08:00" /></FormFieldControl></FormField>
        </CardBody>
      </Card>
      <FormActions sticky card><Button>Huỷ</Button><Button variant="filled" type="submit">Lưu cấu hình</Button></FormActions>
    </form>
  );
}
