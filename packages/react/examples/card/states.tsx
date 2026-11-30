import { Card, CardActions, CardBody, CardFooter, CardHeader, CardLink, CardTitle } from "@adtrue/react";

export default function Example() {
  return (
    <Card flush aria-labelledby="cd-926">
      <CardHeader>
        <CardTitle id="cd-926">Bảng phát</CardTitle>
        <CardActions><CardLink href="#">Xem tất cả</CardLink></CardActions>
      </CardHeader>
      <CardBody><p>Thẻ flush dùng cho bảng bên trong.</p></CardBody>
      <CardFooter>Cập nhật 09:27</CardFooter>
    </Card>
  );
}
