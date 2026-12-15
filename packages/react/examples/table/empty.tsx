import { Button, DataTable, EmptyState, Table, TableBody, TableCaption, TableCell, TableHead, TableHeaderCell, TableRow } from "@adtrue/react";
import { Icon } from "@adtrue/icons";

export default function Example() {
  return (
    <>
      <DataTable>
        <Table>
          <TableCaption className="at-sr-only">Màn hình trong nhóm Hà Nội</TableCaption>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Màn hình</TableHeaderCell>
              <TableHeaderCell>Nhóm</TableHeaderCell>
              <TableHeaderCell>Trạng thái</TableHeaderCell>
              <TableHeaderCell kind="num">Lượt phát</TableHeaderCell>
              <TableHeaderCell kind="actions"><span className="at-sr-only">Thao tác</span></TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell kind="empty" colSpan={5}>
                <EmptyState
                  icon={<Icon name="device-desktop" size={40} />}
                  title="Chưa có màn hình nào"
                  description="Thêm màn hình vào nhóm để bắt đầu phát nội dung."
                  actions={<Button asChild variant="filled"><a href="#">Thêm màn hình</a></Button>}
                />
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </DataTable>
      <DataTable>
        <Table>
          <TableCaption className="at-sr-only">Kết quả tìm kiếm</TableCaption>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Màn hình</TableHeaderCell>
              <TableHeaderCell>Trạng thái</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell kind="empty" colSpan={2}>Không có màn hình nào khớp “Vincom”.</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </DataTable>
    </>
  );
}
