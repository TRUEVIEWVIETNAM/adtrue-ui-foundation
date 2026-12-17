import { Card, CardBody, CardHeader, CardTitle, Result } from "@adtrue/react";

export default function Example() {
  return (
    <Card aria-labelledby="rs-card-title">
      <CardHeader><CardTitle id="rs-card-title">Nhập màn hình từ file</CardTitle></CardHeader>
      <CardBody>
        <Result as="div" color="success" icon="circle-check" title="Nhập xong 120 màn hình" titleAs="h3" actions={<><a className="at-btn at-btn--filled" href="#">Xem danh sách màn hình</a><button className="at-btn" type="button">Nhập file khác</button></>} />
      </CardBody>
    </Card>
  );
}
