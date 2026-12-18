import { Button, DataTable, Table, TableBulk, TableBulkCount, TableCell, TableDetailRow, TableExpandCell, TableHeaderCell, TableSelectAll, TableSelectRow } from "@adtrue/react";
import { Fragment } from "react";

const campaigns = [
  { id: "cp-tet", name: "Khuyến mãi Tết", screens: 18, plays: 24800, schedule: [["Vincom Bà Triệu · LED 01", "08:00–22:00", "1.420"], ["Royal City · LED 04", "09:00–21:00", "1.180"]] },
  { id: "cp-vin", name: "Quảng cáo Vinamilk", screens: 12, plays: 15430, open: true, schedule: [["Aeon Long Biên · Kiosk 02", "10:00–20:00", "860"], ["Big C Thăng Long · LCD 07", "08:00–22:00", "1.050"]] },
  { id: "cp-nb", name: "Thông báo nội bộ", screens: 43, plays: 9120, schedule: [["Tất cả màn hình", "07:30–08:00", "9.120"]] },
  { id: "cp-grab", name: "Quảng cáo Grab", screens: 10, plays: 8840, schedule: [["Vincom Đồng Khởi · LED 02", "11:00–14:00", "640"]] },
];
const fmt = (n: number) => n.toLocaleString("vi-VN");

export default function Example() {
  return (
    <DataTable clientSort>
      <TableBulk><span>Đã chọn <TableBulkCount>0</TableBulkCount></span><Button size="sm" variant="light">Tạm dừng</Button></TableBulk>
      <Table>
        <caption className="at-sr-only">Chiến dịch đang chạy</caption>
        <thead>
          <tr>
            <TableHeaderCell kind="select"><TableSelectAll label="Chọn tất cả" /></TableHeaderCell>
            <TableHeaderCell><span className="at-sr-only">Chi tiết</span></TableHeaderCell>
            <TableHeaderCell column="name" sort="none" sortHref="?sort=name">Chiến dịch</TableHeaderCell>
            <TableHeaderCell column="screens" kind="num">Màn hình</TableHeaderCell>
            <TableHeaderCell column="plays" kind="num" sort="none" sortHref="?sort=plays">Lượt phát</TableHeaderCell>
          </tr>
        </thead>
        <tbody>
          {campaigns.map((c) => (
            <Fragment key={c.id}>
              <tr id={c.id}>
                <TableCell kind="select" label="Chọn"><TableSelectRow label={`Chọn ${c.name}`} /></TableCell>
                <TableExpandCell controls={`${c.id}-detail`} label={`Lịch phát của ${c.name}`} defaultExpanded={c.open} />
                <TableCell label="Chiến dịch" column="name">{c.name}</TableCell>
                <TableCell label="Màn hình" column="screens" kind="num">{c.screens}</TableCell>
                <TableCell label="Lượt phát" column="plays" kind="num" sortValue={c.plays}>{fmt(c.plays)}</TableCell>
              </tr>
              <TableDetailRow id={`${c.id}-detail`} for={c.id} colSpan={5}>
                <ul className="at-list" aria-label={`Lịch phát của ${c.name}`}>
                  {c.schedule.map(([screen, time, plays]) => (
                    <li className="at-list__item" key={screen}>
                      <div className="at-list__body"><span className="at-list__title">{screen}</span><span className="at-list__meta">{time} · {plays} lượt</span></div>
                    </li>
                  ))}
                </ul>
              </TableDetailRow>
            </Fragment>
          ))}
        </tbody>
      </Table>
    </DataTable>
  );
}
