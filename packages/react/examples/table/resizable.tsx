import { DataTable, Table, TableCell, TableColumns, TableColumnsReset, TableColumnToggle, TableHeaderCell, TableToolbar } from "@adtrue/react";

const rows = [
  ["KM-TET", "Khuyến mãi Tết", 18, 24800],
  ["TB-NB", "Thông báo nội bộ", 43, 9120],
  ["QC-VIN", "Quảng cáo Vinamilk", 12, 15430],
  ["QC-GRAB", "Quảng cáo Grab", 10, 8840],
] as const;
const fmt = (n: number) => n.toLocaleString("vi-VN");

export default function Example() {
  return (
    <DataTable persist="campaigns">
      <TableToolbar hidden data-at-js-only="">
        <TableColumns legend="Hiện cột">
          <TableColumnToggle column="code" label="Mã" />
          <TableColumnToggle column="name" label="Chiến dịch" required />
          <TableColumnToggle column="screens" label="Màn hình" />
          <TableColumnToggle column="plays" label="Lượt phát" />
        </TableColumns>
        <TableColumnsReset label="Đặt lại cột" />
      </TableToolbar>
      <Table resizable>
        <caption className="at-sr-only">Chiến dịch đang chạy</caption>
        <thead>
          <tr>
            <TableHeaderCell column="code">Mã</TableHeaderCell>
            <TableHeaderCell column="name">Chiến dịch</TableHeaderCell>
            <TableHeaderCell column="screens" kind="num">Màn hình</TableHeaderCell>
            <TableHeaderCell column="plays" kind="num">Lượt phát</TableHeaderCell>
          </tr>
        </thead>
        <tbody>
          {rows.map(([code, name, screens, plays]) => (
            <tr key={code}>
              <TableCell label="Mã" column="code">{code}</TableCell>
              <TableCell label="Chiến dịch" column="name">{name}</TableCell>
              <TableCell label="Màn hình" column="screens" kind="num">{screens}</TableCell>
              <TableCell label="Lượt phát" column="plays" kind="num">{fmt(plays)}</TableCell>
            </tr>
          ))}
        </tbody>
      </Table>
    </DataTable>
  );
}
