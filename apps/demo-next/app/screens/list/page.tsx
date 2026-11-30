import {
  Button, DataTable, FormField, FormFieldLabel, MultiSelect, Pagination, PaginationList, PaginationNext, PaginationPage, PaginationPrev, PaginationSummary, PaginationEllipsis,
  Search, Select, Stack, StatusDot, Table, TableBody, TableBulk, TableBulkCount, TableCaption, TableCell, TableColumns, TableColumnToggle, TableHead, TableHeaderCell,
  TableRow, TableSelectAll, TableSelectRow, TableToolbar,
} from "@adtrue/react";
import { ALL_SCREENS, num } from "../_ui/data";
import { DemoShell, Header, Icon } from "../_ui/shell";

export const metadata = { title: "Màn hình · AdTRUE" };

export default function Page() {
  return (
    <DemoShell current="list">
      <Header title="Màn hình" description="43 màn hình · 39 đang online" actions={<Button asChild variant="primary" icon={<Icon name="add" size={16} />}><a href="form">Thêm màn hình</a></Button>} />
      <Stack gap={4}>
        <Stack direction="row" wrap gap={3}>
          <Search label="Tìm màn hình" inputProps={{ name: "q", placeholder: "Tìm màn hình…" }} />
          <FormField><FormFieldLabel htmlFor="list-status">Trạng thái</FormFieldLabel><Select id="list-status" name="status"><option>Tất cả</option><option>Online</option><option>Offline</option><option>Có lỗi</option></Select></FormField>
          <FormField><FormFieldLabel htmlFor="list-groups">Nhóm</FormFieldLabel><MultiSelect id="list-groups" label="Nhóm" name="groups" options={[{ label: "Hà Nội" }, { label: "TP.HCM" }, { label: "Miền Trung" }]} /></FormField>
        </Stack>
        <DataTable>
          <TableToolbar>
            <TableColumns legend="Hiện cột"><TableColumnToggle column="group" label="Nhóm" /><TableColumnToggle column="plays" label="Lượt phát" /></TableColumns>
          </TableToolbar>
          <TableBulk><span>Đã chọn <TableBulkCount>0</TableBulkCount></span><Button size="sm" variant="secondary">Gán playlist</Button><Button size="sm" variant="danger">Xoá</Button></TableBulk>
          <Table>
            <TableCaption className="at-sr-only">Danh sách màn hình</TableCaption>
            <TableHead>
              <TableRow>
                <TableHeaderCell kind="select"><TableSelectAll label="Chọn tất cả" /></TableHeaderCell>
                <TableHeaderCell column="name" sort="none" sortHref="?sort=name">Màn hình</TableHeaderCell>
                <TableHeaderCell column="group">Nhóm</TableHeaderCell>
                <TableHeaderCell column="status">Trạng thái</TableHeaderCell>
                <TableHeaderCell column="plays" kind="num" sort="none" sortHref="?sort=plays">Lượt phát</TableHeaderCell>
                <TableHeaderCell kind="actions"><span className="at-sr-only">Thao tác</span></TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {ALL_SCREENS.map((s, i) => (
                <TableRow key={s.name} id={`scr-${i + 1}`}>
                  <TableCell kind="select" label="Chọn"><TableSelectRow label={`Chọn ${s.name}`} /></TableCell>
                  <TableCell label="Màn hình" column="name" sortValue={s.name}><a href="detail">{s.name}</a></TableCell>
                  <TableCell label="Nhóm" column="group">{s.group}</TableCell>
                  <TableCell label="Trạng thái" column="status"><StatusDot status={s.tone}>{s.text}</StatusDot></TableCell>
                  <TableCell kind="num" label="Lượt phát" column="plays" sortValue={String(s.plays)}>{num(s.plays)}</TableCell>
                  <TableCell kind="actions" label="Thao tác"><a href="detail">Xem</a></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DataTable>
        <Pagination aria-label="Phân trang">
          <PaginationPrev href="?page=1" label="Trang trước" />
          <PaginationList>
            <PaginationPage href="?page=1">1</PaginationPage>
            <PaginationPage href="?page=2" current>2</PaginationPage>
            <PaginationPage href="?page=3">3</PaginationPage>
            <PaginationEllipsis />
            <PaginationPage href="?page=8">8</PaginationPage>
          </PaginationList>
          <PaginationSummary>Trang 2 / 8</PaginationSummary>
          <PaginationNext href="?page=3" label="Trang sau" />
        </Pagination>
      </Stack>
    </DemoShell>
  );
}
