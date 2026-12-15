import { DataTable, Table, TableBody, TableCaption, TableCell, TableHead, TableHeaderCell, TableRow } from "@adtrue/react";

export default function Example() {
  return (
    <DataTable>
      <Table className="at-table--striped">
        <TableCaption>Tỉ lệ chia sẻ tháng 11: cột &quot;Vượt (điểm)&quot; dương là công ty phát quá hợp đồng</TableCaption>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Công ty</TableHeaderCell>
            <TableHeaderCell kind="num">Hợp đồng</TableHeaderCell>
            <TableHeaderCell kind="num">Đã phát</TableHeaderCell>
            <TableHeaderCell kind="num">Vượt (điểm)</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow><TableCell label="Công ty">Vincom Bà Triệu</TableCell><TableCell kind="num" label="Hợp đồng">1.240</TableCell><TableCell kind="num" label="Đã phát">1.252</TableCell><TableCell kind="num" tone="danger" label="Vượt (điểm)">+12</TableCell></TableRow>
          <TableRow><TableCell label="Công ty">Aeon Long Biên</TableCell><TableCell kind="num" label="Hợp đồng">980</TableCell><TableCell kind="num" label="Đã phát">980</TableCell><TableCell kind="num" label="Vượt (điểm)">0</TableCell></TableRow>
          <TableRow><TableCell label="Công ty">Royal City</TableCell><TableCell kind="num" label="Hợp đồng">1.500</TableCell><TableCell kind="num" label="Đã phát">1.497</TableCell><TableCell kind="num" tone="success" label="Vượt (điểm)">-3</TableCell></TableRow>
          <TableRow><TableCell label="Công ty">Times City</TableCell><TableCell kind="num" label="Hợp đồng">860</TableCell><TableCell kind="num" label="Đã phát">866</TableCell><TableCell kind="num" tone="warning" label="Vượt (điểm)">+6</TableCell></TableRow>
        </TableBody>
      </Table>
    </DataTable>
  );
}
