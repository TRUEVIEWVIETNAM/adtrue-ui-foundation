import { BackToTop, DataTable, PageHeader, PageHeaderDescription, PageHeaderMain, PageHeaderTitle, Stack, Table, TableBody, TableCaption, TableCell, TableHead, TableHeaderCell, TableRow } from "@adtrue/react";

const rows = Array.from({ length: 24 }, (_, i) => ({ name: `LED ${String(i + 1).padStart(2, "0")} · Vincom Bà Triệu`, plays: 1200 + (i + 1) * 37 }));

export default function Example() {
  return (
    <>
      <Stack>
        <PageHeader><PageHeaderMain><PageHeaderTitle id="top" tabIndex={-1}>Báo cáo lượt phát tháng 1/2027</PageHeaderTitle><PageHeaderDescription>Lượt phát của từng màn hình trong tháng. Cuộn quá hai màn hình thì nút lên đầu trang hiện ở góc dưới phải.</PageHeaderDescription></PageHeaderMain></PageHeader>
        <DataTable>
          <Table>
            <TableCaption>Lượt phát theo màn hình</TableCaption>
            <TableHead><TableRow><TableHeaderCell>Màn hình</TableHeaderCell><TableHeaderCell kind="num">Lượt phát</TableHeaderCell></TableRow></TableHead>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.name}><TableCell label="Màn hình">{r.name}</TableCell><TableCell label="Lượt phát" kind="num">{r.plays.toLocaleString("vi-VN")}</TableCell></TableRow>
              ))}
            </TableBody>
          </Table>
        </DataTable>
      </Stack>
      <BackToTop />
    </>
  );
}
