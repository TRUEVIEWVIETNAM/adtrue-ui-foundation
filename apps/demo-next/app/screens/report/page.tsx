import { AILabel, Card, CardBody, CardHeader, CardTitle, Chart, DateRangePicker, DropdownMenu, MenuItem, Stack, Stat, StatDelta, StatLabel, StatStrip, StatTotal, StatValue, Table, TableBody, TableCaption, TableCell, TableHead, TableHeaderCell, TableRow } from "@adtrue/react";
import { DemoBars } from "../_ui/bars";
import { num } from "../_ui/data";
import { DemoShell, Header } from "../_ui/shell";

export const metadata = { title: "Báo cáo lượt phát · AdTRUE" };

const REGIONS: [string, number, string][] = [["Hà Nội", 4120, "48,9%"], ["TP.HCM", 3300, "39,2%"], ["Miền Trung", 1000, "11,9%"]];

export default function Page() {
  return (
    <DemoShell current="report">
      <Header
        title="Báo cáo lượt phát"
        description="Theo khoảng ngày và khu vực."
        actions={
          <DropdownMenu label="Xuất file" align="end">
            <MenuItem href="#" icon="file-text" download="">CSV</MenuItem>
            <MenuItem href="#" icon="table" download="">Excel</MenuItem>
          </DropdownMenu>
        }
      />
      <Stack gap={6}>
        <DateRangePicker id="rp" legend="Khoảng ngày" defaultValue={{ from: "2026-11-24", to: "2026-11-30" }} />
        <StatStrip>
          <Stat><StatLabel>Tổng lượt phát</StatLabel><StatValue>8.420</StatValue><StatDelta trend="up">+12% so với kỳ trước</StatDelta></Stat>
          <Stat><StatLabel>Thời lượng phát</StatLabel><StatValue>702 giờ</StatValue><StatDelta>Trung bình 100 giờ/ngày</StatDelta></Stat>
          <Stat><StatLabel>Màn hình có phát</StatLabel><StatValue>41 <StatTotal>/ 43</StatTotal></StatValue><StatDelta>2 màn hình không phát</StatDelta></Stat>
        </StatStrip>
        <Card aria-labelledby="rp-summary">
          <CardHeader>
            <Stack direction="row" gap={2}>
              <CardTitle id="rp-summary">Tóm tắt</CardTitle>
              <AILabel><p>Trợ lý AI tóm tắt từ số liệu lượt phát 24/11–30/11/2026.</p><p>Hãy kiểm tra lại trước khi dùng.</p></AILabel>
            </Stack>
          </CardHeader>
          <CardBody><p>Lượt phát tăng 12% so với kỳ trước, cao nhất vào thứ Năm với 1.540 lượt. 2 màn hình không phát cả tuần: nên kiểm tra kết nối.</p></CardBody>
        </Card>
        <Chart title="Lượt phát theo ngày" titleId="rp-chart" meta="24/11 – 30/11/2026" ratio="3 / 1" summary="Biểu đồ cột lượt phát từ 24/11 đến 30/11/2026, cao nhất thứ Năm 1.540 lượt">
          <DemoBars />
        </Chart>
        <Card flush aria-labelledby="rp-regions">
          <CardHeader><CardTitle id="rp-regions">Theo khu vực</CardTitle></CardHeader>
          <Table>
            <TableCaption className="at-sr-only">Lượt phát theo khu vực</TableCaption>
            <TableHead><TableRow><TableHeaderCell>Khu vực</TableHeaderCell><TableHeaderCell kind="num">Lượt phát</TableHeaderCell><TableHeaderCell kind="num">Tỷ lệ</TableHeaderCell></TableRow></TableHead>
            <TableBody>
              {REGIONS.map(([r, v, pct]) => (
                <TableRow key={r}><TableCell label="Khu vực">{r}</TableCell><TableCell kind="num" label="Lượt phát">{num(v)}</TableCell><TableCell kind="num" label="Tỷ lệ">{pct}</TableCell></TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </Stack>
    </DemoShell>
  );
}
