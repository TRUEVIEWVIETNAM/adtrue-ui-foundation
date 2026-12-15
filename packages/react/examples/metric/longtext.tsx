import { Card, CardBody, CardHeader, CardTitle, Grid, Metric } from "@adtrue/react";

export default function Example() {
  return (
    <Grid cols={2}>
      <Card aria-labelledby="ml-1"><CardHeader><CardTitle id="ml-1">Doanh thu quảng cáo của toàn bộ hệ thống màn hình khu vực miền Bắc</CardTitle></CardHeader><CardBody><Metric display label="Tổng doanh thu đã đối soát với các đối tác phân phối nội dung" value="1.234.567.890.123 ₫" delta="+1.234.567 ₫ so với cùng kỳ năm trước của toàn bộ hệ thống" trend="up" /></CardBody></Card>
      <Card aria-labelledby="ml-2"><CardHeader><CardTitle id="ml-2" data-at-longtext="">Màn hình</CardTitle></CardHeader><CardBody><Metric label="Màn hình Vincom Bà Triệu · LED 01 tầng hầm khu B (đang phát)" value="41" total="/ 43 màn hình đang hoạt động" /></CardBody></Card>
    </Grid>
  );
}
