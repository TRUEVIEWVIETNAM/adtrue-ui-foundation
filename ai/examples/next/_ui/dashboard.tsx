import {
  Button, Card, CardActions, CardHeader, CardLink, CardTitle, Chart, Stack, Stat, StatDelta, StatLabel, StatStrip, StatTotal, StatValue,
  StatusDot, Table, TableBody, TableCaption, TableCell, TableHead, TableHeaderCell, TableRow,
} from "@adtrue/react";
import { DemoBars } from "./bars";
import { ATTENTION, num } from "./data";
import { Header } from "./shell";

/** Main content of the dashboard (also under the assistant panel page). */
export function DashboardContent() {
  return (
    <>
      <Header title="Tổng quan" description="Cập nhật lúc 09:30, 30/11/2026" actions={<Button asChild variant="secondary"><a href="report">Xem báo cáo</a></Button>} />
      <Stack gap={6}>
        <StatStrip>
          <Stat><StatLabel>Màn hình online</StatLabel><StatValue>39 <StatTotal>/ 43</StatTotal></StatValue><StatDelta trend="down">−2 so với hôm qua</StatDelta></Stat>
          <Stat><StatLabel>Lượt phát hôm nay</StatLabel><StatValue>8.420</StatValue><StatDelta trend="up">+12% so với tuần trước</StatDelta></Stat>
          <Stat><StatLabel>Đạt kế hoạch phát</StatLabel><StatValue>96,4%</StatValue><StatDelta>8.420 / 8.735 lượt</StatDelta></Stat>
          <Stat><StatLabel>Lỗi phát</StatLabel><StatValue>3</StatValue><StatDelta>2 lỗi file, 1 mất kết nối</StatDelta></Stat>
        </StatStrip>
        <Chart title="Lượt phát theo ngày" titleId="dash-chart" meta="7 ngày qua" ratio="3 / 1" summary="Biểu đồ cột lượt phát 7 ngày qua, cao nhất thứ Năm 1.540 lượt, thấp nhất Chủ nhật 860 lượt" legend={[{ label: "Lượt phát", series: 1 }]}>
          <DemoBars />
        </Chart>
        <Card aria-labelledby="dash-attention">
          <CardHeader><CardTitle id="dash-attention">Màn hình cần chú ý</CardTitle><CardActions><CardLink href="list">Xem tất cả</CardLink></CardActions></CardHeader>
          <Table>
            <TableCaption className="at-sr-only">Màn hình cần chú ý</TableCaption>
            <TableHead><TableRow><TableHeaderCell>Màn hình</TableHeaderCell><TableHeaderCell>Nhóm</TableHeaderCell><TableHeaderCell>Trạng thái</TableHeaderCell><TableHeaderCell kind="num">Lượt phát hôm nay</TableHeaderCell></TableRow></TableHead>
            <TableBody>
              {ATTENTION.map((s) => (
                <TableRow key={s.name}>
                  <TableCell label="Màn hình"><a href="detail">{s.name}</a></TableCell>
                  <TableCell label="Nhóm">{s.group}</TableCell>
                  <TableCell label="Trạng thái"><StatusDot status={s.tone}>{s.text}</StatusDot></TableCell>
                  <TableCell kind="num" label="Lượt phát hôm nay">{num(s.plays)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </Stack>
    </>
  );
}
