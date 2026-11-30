import { Chart } from "@adtrue/react";
import { chartLegend, DemoBars } from "../_shared/chart";

export default function Example() {
  return (
    <Chart title="Lượt phát theo ngày" titleId="ch-00" meta="7 ngày qua" summary="Biểu đồ cột: Lượt phát theo ngày, cao nhất thứ Năm 90 lượt" legend={chartLegend}>
      <DemoBars />
    </Chart>
  );
}
