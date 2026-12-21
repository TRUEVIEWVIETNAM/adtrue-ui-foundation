import { Button, FormActions, Link, Table, TableBody, TableCaption, TableCell, TableChoiceCell, TableHead, TableHeaderCell, TableRow } from "@adtrue/react";

const plans = [
  { value: "basic", name: "Cơ bản", screens: 10, storage: "20 GB", price: "1.500.000 ₫" },
  { value: "standard", name: "Tiêu chuẩn", screens: 50, storage: "100 GB", price: "6.000.000 ₫" },
  { value: "enterprise", name: "Doanh nghiệp", screens: 200, storage: "500 GB", price: "20.000.000 ₫" },
];

export default function Example() {
  return (
    <form className="at-stack" method="post" action="#">
      <div className="at-table-wrap">
        <Table choice>
          <TableCaption>Chọn gói phát</TableCaption>
          <TableHead>
            <TableRow>
              <TableHeaderCell kind="choice"><span className="at-sr-only">Chọn</span></TableHeaderCell>
              <TableHeaderCell>Gói</TableHeaderCell>
              <TableHeaderCell kind="num">Số màn hình</TableHeaderCell>
              <TableHeaderCell kind="num">Dung lượng</TableHeaderCell>
              <TableHeaderCell kind="num">Giá mỗi tháng</TableHeaderCell>
              <TableHeaderCell><span className="at-sr-only">Chi tiết</span></TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {plans.map((p, i) => (
              <TableRow key={p.value}>
                <TableChoiceCell name="plan" value={p.value} label={p.name} defaultChecked={i === 0} />
                <TableCell label="Gói">{p.name}</TableCell>
                <TableCell label="Số màn hình" kind="num">{p.screens}</TableCell>
                <TableCell label="Dung lượng" kind="num">{p.storage}</TableCell>
                <TableCell label="Giá mỗi tháng" kind="num">{p.price}</TableCell>
                <TableCell label="Chi tiết"><Link href="#">Xem chi tiết</Link></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <FormActions><Button variant="filled" type="submit">Đổi gói</Button></FormActions>
    </form>
  );
}
