import { Table } from "@adtrue/react";

type Tone = "success" | "warning" | "danger" | "neutral";
const cols = ["Khách hàng", "Trạng thái", "Bắt đầu", "Kết thúc", "Màn hình", "Lượt phát", "Ngân sách (đ)", "Đã chi (đ)"];
const rows: [string, string, Tone, string, string, string, string, string, string, string][] = [
  ["Tết 2027 · Vinamilk", "Vinamilk", "success", "Đang chạy", "01/01/2027", "15/02/2027", "128", "412.380", "350.000.000", "182.400.000"],
  ["Back to school", "Thiên Long", "warning", "Chờ duyệt", "15/08/2027", "15/09/2027", "64", "0", "120.000.000", "0"],
  ["Khai trương Aeon Huế", "Aeon Việt Nam", "success", "Đang chạy", "20/11/2026", "31/12/2026", "42", "96.210", "80.000.000", "51.700.000"],
  ["Black Friday 2026", "Thế Giới Di Động", "neutral", "Đã kết thúc", "25/11/2026", "30/11/2026", "210", "1.204.880", "500.000.000", "498.600.000"],
  ["Ra mắt iPhone 18", "FPT Shop", "danger", "Tạm dừng", "05/10/2026", "05/11/2026", "96", "233.540", "260.000.000", "140.250.000"],
  ["Giáng sinh an lành", "Highlands Coffee", "success", "Đang chạy", "10/12/2026", "26/12/2026", "58", "38.900", "60.000.000", "12.300.000"],
];

export default function Example() {
  return (
    <div className="at-table-wrap">
      <Table stickyLastCol>
        <caption className="at-sr-only">Chiến dịch quảng cáo</caption>
        <thead>
          <tr>
            <th scope="col">Chiến dịch</th>
            {cols.map((c, i) => <th key={c} scope="col" className={i >= 4 ? "at-table__num" : undefined}>{c}</th>)}
            <th scope="col" className="at-table__actions"><span className="at-sr-only">Thao tác</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, customer, tone, status, start, end, screens, plays, budget, spent]) => (
            <tr key={name}>
              <td data-label="Chiến dịch">{name}</td>
              <td data-label="Khách hàng">{customer}</td>
              <td data-label="Trạng thái"><span className={`at-status at-status--${tone}`}><span className="at-status__dot" aria-hidden="true"></span><span className="at-status__text">{status}</span></span></td>
              <td data-label="Bắt đầu">{start}</td>
              <td data-label="Kết thúc">{end}</td>
              <td className="at-table__num" data-label="Màn hình">{screens}</td>
              <td className="at-table__num" data-label="Lượt phát">{plays}</td>
              <td className="at-table__num" data-label="Ngân sách (đ)">{budget}</td>
              <td className="at-table__num" data-label="Đã chi (đ)">{spent}</td>
              <td className="at-table__actions" data-label="Thao tác"><a href="#" aria-label={`Sửa ${name}`}>Sửa</a> · <a href="#" aria-label={`Báo cáo ${name}`}>Báo cáo</a></td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
