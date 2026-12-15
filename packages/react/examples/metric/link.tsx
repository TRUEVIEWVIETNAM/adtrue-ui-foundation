import { Card, Grid, Metric } from "@adtrue/react";

export default function Example() {
  return (
    <Grid cols={3}>
      <Card as="a" href="?status=offline"><Metric label="Màn hình mất kết nối" value="0" hint="0% · 1.472 màn hình đang online" /></Card>
      <Card as="a" href="?status=pending"><Metric label="Khách hàng chờ duyệt" value="12" hint="Cần duyệt và gán công ty" /></Card>
      <Card as="a" href="?status=today"><Metric label="Lượt phát hôm nay" value="12.480" delta="+8% so với hôm qua" trend="up" hint="Cập nhật 5 phút trước" /></Card>
    </Grid>
  );
}
