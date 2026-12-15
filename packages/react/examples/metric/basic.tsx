import { Card, CardBody, CardHeader, CardTitle, Grid, Metric } from "@adtrue/react";

export default function Example() {
  return (
    <Grid cols={3}>
      <Card aria-labelledby="mt-1"><CardHeader><CardTitle id="mt-1">Lượt phát hôm nay</CardTitle></CardHeader><CardBody><Metric display label="Tổng lượt phát" value="12.480" delta="+8% so với hôm qua" trend="up" /></CardBody></Card>
      <Card aria-labelledby="mt-2"><CardHeader><CardTitle id="mt-2">Màn hình</CardTitle></CardHeader><CardBody><Metric label="Đang online" value="41" total="/ 43" /></CardBody></Card>
      <Card aria-labelledby="mt-3"><CardHeader><CardTitle id="mt-3">Lỗi phát</CardTitle></CardHeader><CardBody><Metric label="Trong 24 giờ" value="3" delta="+2 so với hôm qua" trend="down" /></CardBody></Card>
    </Grid>
  );
}
