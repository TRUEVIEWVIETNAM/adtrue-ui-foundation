import { Chart, ChartCell, ChartCells, statusClass, type ChartStatus } from "@adtrue/react";

const tiles: Array<[string, ChartStatus, string]> = [
  ["LED 01", "success", "Đang phát"],
  ["LED 02", "success", "Đang phát"],
  ["Kiosk 03", "warning", "Mất tín hiệu 5 phút"],
  ["LCD 04", "success", "Đang phát"],
  ["LCD 05", "danger", "Ngoại tuyến"],
  ["LED 06", "success", "Đang phát"],
  ["LCD 07", "success", "Đang phát"],
  ["Kiosk 08", "danger", "Ngoại tuyến"],
  ["LED 09", "success", "Đang phát"],
  ["LCD 10", "warning", "Lịch trống"],
  ["LCD 11", "success", "Đang phát"],
  ["LED 12", "success", "Đang phát"],
];

export default function Example() {
  return (
    <Chart
      type="tiles"
      title="Trạng thái màn hình"
      titleId="tl-t"
      meta="Cập nhật 09:42"
      legend={[
        { status: "success", label: "Đang phát" },
        { status: "warning", label: "Cần kiểm tra" },
        { status: "danger", label: "Ngoại tuyến" },
      ]}
    >
      <ChartCells>
        {tiles.map(([name, status, text], i) => (
          <ChartCell key={name} className={statusClass(status)} href={`?screen=${i + 1}`} aria-label={`${name}: ${text}`} title={`${name}: ${text}`} />
        ))}
      </ChartCells>
    </Chart>
  );
}
