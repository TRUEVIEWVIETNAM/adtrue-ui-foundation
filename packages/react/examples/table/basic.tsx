import { Button, DataTable, StatusDot, Table, TableBody, TableBulk, TableBulkCount, TableCaption, TableCell, TableColumnToggle, TableColumns, TableHead, TableHeaderCell, TableRow, TableSelectAll, TableSelectRow, TableToolbar } from "@adtrue/react";

export default function Example() {
  return (
    <DataTable>
      <TableToolbar hidden data-at-js-only="">
        <TableColumns legend="Hiện cột"><TableColumnToggle column="plays" label="Lượt phát" /></TableColumns>
      </TableToolbar>
      <TableBulk><span>Đã chọn <TableBulkCount>0</TableBulkCount></span><Button size="sm" variant="filled" color="danger">Xoá</Button></TableBulk>
      <Table>
        <TableCaption className="at-sr-only">Màn hình cần chú ý</TableCaption>
        <TableHead>
          <TableRow>
            <TableHeaderCell kind="select"><TableSelectAll label="Chọn tất cả" /></TableHeaderCell>
            <TableHeaderCell column="name" sort="none" sortHref="?sort=name">Màn hình</TableHeaderCell>
            <TableHeaderCell column="group">Nhóm</TableHeaderCell>
            <TableHeaderCell column="status">Trạng thái</TableHeaderCell>
            <TableHeaderCell kind="num" column="plays" sort="none" sortHref="?sort=plays">Lượt phát</TableHeaderCell>
            <TableHeaderCell kind="actions"><span className="at-sr-only">Thao tác</span></TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
        <TableRow>
          <TableCell kind="select" label="Chọn"><TableSelectRow label="Chọn Vincom Bà Triệu · LED 01" /></TableCell>
          <TableCell label="Màn hình" column="name" sortValue="Vincom Bà Triệu · LED 01"><span>Vincom Bà Triệu · LED 01</span></TableCell>
          <TableCell label="Nhóm" column="group">Hà Nội</TableCell>
          <TableCell label="Trạng thái" column="status"><StatusDot status="success">Online</StatusDot></TableCell>
          <TableCell kind="num" label="Lượt phát" column="plays" sortValue="1204">1.204</TableCell>
          <TableCell kind="actions" label="Thao tác"><a href="#">Xem</a></TableCell>
        </TableRow>
        <TableRow>
          <TableCell kind="select" label="Chọn"><TableSelectRow label="Chọn Aeon Tân Phú · Kiosk 03" /></TableCell>
          <TableCell label="Màn hình" column="name" sortValue="Aeon Tân Phú · Kiosk 03"><span>Aeon Tân Phú · Kiosk 03</span></TableCell>
          <TableCell label="Nhóm" column="group">TP.HCM</TableCell>
          <TableCell label="Trạng thái" column="status"><StatusDot status="danger">Offline 3 giờ</StatusDot></TableCell>
          <TableCell kind="num" label="Lượt phát" column="plays" sortValue="0">0</TableCell>
          <TableCell kind="actions" label="Thao tác"><a href="#">Xem</a></TableCell>
        </TableRow>
        <TableRow>
          <TableCell kind="select" label="Chọn"><TableSelectRow label="Chọn Big C Đà Nẵng · LCD 12" /></TableCell>
          <TableCell label="Màn hình" column="name" sortValue="Big C Đà Nẵng · LCD 12"><span>Big C Đà Nẵng · LCD 12</span></TableCell>
          <TableCell label="Nhóm" column="group">Miền Trung</TableCell>
          <TableCell label="Trạng thái" column="status"><StatusDot status="warning">Lỗi file</StatusDot></TableCell>
          <TableCell kind="num" label="Lượt phát" column="plays" sortValue="87">87</TableCell>
          <TableCell kind="actions" label="Thao tác"><a href="#">Xem</a></TableCell>
        </TableRow>
        </TableBody>
      </Table>
    </DataTable>
  );
}
