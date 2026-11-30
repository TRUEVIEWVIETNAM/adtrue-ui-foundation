import { Card, CardActions, CardBody, CardFooter, CardHeader, CardLink, CardTitle } from "@adtrue/react";

export default function Example() {
  return (
    <Card aria-labelledby="cd-516">
      <CardHeader>
        <CardTitle id="cd-516">Màn hình cần chú ý</CardTitle>
        <CardActions><CardLink href="#">Xem tất cả</CardLink></CardActions>
      </CardHeader>
      <CardBody><p>3 màn hình offline hơn 1 giờ.</p></CardBody>
      <CardFooter>Cập nhật 09:27</CardFooter>
    </Card>
  );
}
