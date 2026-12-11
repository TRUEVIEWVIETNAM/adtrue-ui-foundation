import { Card, CardBody, CardHeader, CardTitle, Grid, GridCell, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack>
      <Grid layout="main-aside">
        <GridCell><Card><CardHeader><CardTitle>Nội dung playlist</CardTitle></CardHeader><CardBody><p>12 video · tổng 18 phút 40 giây</p></CardBody></Card></GridCell>
        <GridCell><Card><CardHeader><CardTitle>Thông tin</CardTitle></CardHeader><CardBody><p>Tạo ngày 02/12/2026 · đang phát trên 24 màn hình</p></CardBody></Card></GridCell>
      </Grid>
      <Grid layout="aside-main">
        <GridCell><Card><CardHeader><CardTitle>Bộ lọc</CardTitle></CardHeader><CardBody><p>Khu vực, loại màn hình, trạng thái</p></CardBody></Card></GridCell>
        <GridCell><Card><CardHeader><CardTitle>Danh sách màn hình</CardTitle></CardHeader><CardBody><p>43 màn hình · 39 đang online</p></CardBody></Card></GridCell>
      </Grid>
    </Stack>
  );
}
