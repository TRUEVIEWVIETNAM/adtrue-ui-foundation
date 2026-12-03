import { Table } from "@adtrue/react";

const roles = ["Quản trị hệ thống", "Quản trị công ty", "Biên tập nội dung", "Duyệt chiến dịch", "Kỹ thuật thiết bị", "Kế toán", "Khách xem", "Đối tác"];
const perms = ["Xem màn hình", "Sửa màn hình", "Xoá màn hình", "Xem playlist", "Sửa playlist", "Tạo chiến dịch", "Duyệt chiến dịch", "Xem báo cáo", "Xuất báo cáo", "Mời người dùng", "Đổi vai trò", "Xem hoá đơn", "Cài đặt công ty", "Kết nối ứng dụng", "Xem nhật ký"];

export default function Example() {
  return (
    <div className="at-table-wrap">
      <Table stickyHeader stickyFirstCol>
        <caption className="at-sr-only">Quyền theo vai trò</caption>
        <thead>
          <tr>
            <th scope="col" className="at-table__select"><label className="at-checkbox"><input className="at-checkbox__input" type="checkbox" aria-label="Chọn tất cả quyền" /><span className="at-checkbox__box"></span></label></th>
            <th scope="col">Quyền</th>
            {roles.map((r) => <th key={r} scope="col">{r}</th>)}
          </tr>
        </thead>
        <tbody>
          {perms.map((p, i) => (
            <tr key={p}>
              <td className="at-table__select" data-label="Chọn"><label className="at-checkbox"><input className="at-checkbox__input" type="checkbox" aria-label={`Chọn ${p}`} /><span className="at-checkbox__box"></span></label></td>
              <td data-label="Quyền">{p}</td>
              {roles.map((r, j) => <td key={r} data-label={r}>{(i + j) % 3 !== 0 ? "Có" : "—"}</td>)}
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
