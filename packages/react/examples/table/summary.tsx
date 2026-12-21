import { DataTable, Table, TableCell, TableColumns, TableColumnToggle, TableHeaderCell, TableSummary, TableToolbar } from "@adtrue/react";

const rows = [
  ["KM-TET", "Khuyến mãi Tết", 18, 24800, "98,2%"],
  ["TB-NB", "Thông báo nội bộ", 43, 9120, "99,6%"],
  ["QC-VIN", "Quảng cáo Vinamilk", 12, 15430, "97,4%"],
  ["QC-HL", "Quảng cáo Highlands", 9, 7210, "96,8%"],
  ["SK-8-3", "Sự kiện 8/3", 6, 3380, "99,1%"],
  ["QC-TPB", "Quảng cáo TPBank", 14, 11960, "98,7%"],
  ["HD-AT", "Hướng dẫn an toàn", 43, 6450, "100%"],
  ["QC-GRAB", "Quảng cáo Grab", 10, 8840, "97,9%"],
] as const;
const fmt = (n: number) => n.toLocaleString("vi-VN");
const total = rows.reduce((t, r) => t + r[3], 0);

export default function Example() {
  return (
    <DataTable>
      <TableToolbar hidden data-at-js-only="">
        <TableColumns legend="Hiện cột">
          <TableColumnToggle column="code" label="Mã" />
          <TableColumnToggle column="plays" label="Lượt phát" />
        </TableColumns>
      </TableToolbar>
      <Table stickyHeader>
        <caption className="at-sr-only">Lượt phát theo chiến dịch, tháng 11/2026</caption>
        <thead>
          <tr>
            <TableHeaderCell column="code">Mã</TableHeaderCell>
            <TableHeaderCell column="name">Chiến dịch</TableHeaderCell>
            <TableHeaderCell column="screens" kind="num">Màn hình</TableHeaderCell>
            <TableHeaderCell column="plays" kind="num">Lượt phát</TableHeaderCell>
            <TableHeaderCell column="rate" kind="num">Tỉ lệ phát đúng</TableHeaderCell>
          </tr>
        </thead>
        <tbody>
          {rows.map(([code, name, screens, plays, rate]) => (
            <tr key={code}>
              <TableCell label="Mã" column="code">{code}</TableCell>
              <TableCell label="Chiến dịch" column="name">{name}</TableCell>
              <TableCell label="Màn hình" column="screens" kind="num">{screens}</TableCell>
              <TableCell label="Lượt phát" column="plays" kind="num">{fmt(plays)}</TableCell>
              <TableCell label="Tỉ lệ phát đúng" column="rate" kind="num">{rate}</TableCell>
            </tr>
          ))}
        </tbody>
        <TableSummary>
          <tr>
            <th scope="row" data-label="Tổng" data-col="code">Tổng</th>
            <TableCell label="Chiến dịch" column="name">8 chiến dịch</TableCell>
            <TableCell label="Màn hình" column="screens" kind="num">43</TableCell>
            <TableCell label="Lượt phát" column="plays" kind="num">{fmt(total)}</TableCell>
            <TableCell label="Tỉ lệ phát đúng" column="rate" kind="num">98,4%</TableCell>
          </tr>
        </TableSummary>
      </Table>
    </DataTable>
  );
}
