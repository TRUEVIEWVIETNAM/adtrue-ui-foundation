import { Card, CardBody, CardHeader, CardTitle, Grid, Metric } from "@adtrue/react";

export default function Example() {
  return (
    <Grid cols={2}>
      <Card aria-labelledby="ms-1"><CardHeader><CardTitle id="ms-1">Tăng</CardTitle></CardHeader><CardBody><Metric label="Doanh thu tháng" value="1.240.000.000 ₫" delta="+12% so với tháng trước" trend="up" /></CardBody></Card>
      <Card aria-labelledby="ms-2"><CardHeader><CardTitle id="ms-2">Giảm</CardTitle></CardHeader><CardBody><Metric label="Tỉ lệ phát đúng lịch" value="94,2%" delta="-1,3 điểm so với tuần trước" trend="down" /></CardBody></Card>
      <Card aria-labelledby="ms-3"><CardHeader><CardTitle id="ms-3">Có tổng</CardTitle></CardHeader><CardBody><Metric label="Lịch chờ duyệt" value="2" total="/ 142" /></CardBody></Card>
      <Card aria-labelledby="ms-4"><CardHeader><CardTitle id="ms-4">Không có so sánh</CardTitle></CardHeader><CardBody><Metric display label="Hoạt động trong ngày" value="1.032" /></CardBody></Card>
    </Grid>
  );
}
