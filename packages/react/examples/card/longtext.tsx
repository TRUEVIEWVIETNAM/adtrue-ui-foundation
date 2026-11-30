import { Card, CardActions, CardBody, CardFooter, CardHeader, CardLink, CardTitle } from "@adtrue/react";

export default function Example() {
  return (
    <Card aria-labelledby="cd-520">
      <CardHeader>
        <CardTitle id="cd-520"><span data-at-longtext="">Tiêu đề</span></CardTitle>
        <CardActions><CardLink href="#">Xem tất cả</CardLink></CardActions>
      </CardHeader>
      <CardBody><p>3 màn hình offline hơn 1 giờ.</p></CardBody>
      <CardFooter>Cập nhật 09:27</CardFooter>
    </Card>
  );
}
