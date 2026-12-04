import { Card, CardActions, CardBody, CardHeader, CardLink, CardTitle, Table } from "@adtrue/react";

const rows = [
  ["Quảng cáo Tết · 1080p", "Xong", "success", "00:42"],
  ["Khai trương Vincom · 4K", "Đang chạy", "info", "02:15"],
  ["Banner LED 01 · 720p", "Lỗi", "danger", "00:08"],
] as const;

export default function Example() {
  return (
    <Card flush aria-labelledby="tb-card">
      <CardHeader>
        <CardTitle id="tb-card">Job gần đây</CardTitle>
        <CardActions><CardLink href="#">Xem tất cả</CardLink></CardActions>
      </CardHeader>
      <CardBody>
        <div className="at-table-wrap">
          <Table compact>
            <caption className="at-sr-only">Job transcode gần đây</caption>
            <thead><tr><th scope="col">Video</th><th scope="col">Trạng thái</th><th scope="col" className="at-table__num">Thời gian</th></tr></thead>
            <tbody>
              {rows.map(([n, s, c, t]) => (
                <tr key={n}>
                  <td data-label="Video">{n}</td>
                  <td data-label="Trạng thái"><span className={`at-status at-status--${c}`}><span className="at-status__dot" aria-hidden="true"></span><span className="at-status__text">{s}</span></span></td>
                  <td className="at-table__num" data-label="Thời gian">{t}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </CardBody>
    </Card>
  );
}
