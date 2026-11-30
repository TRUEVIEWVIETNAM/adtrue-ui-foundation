import { Chart } from "@adtrue/react";
import { chartLegend } from "../_shared/chart";

export default function Example() {
  return (
    <Chart
      title="Lượt phát hôm nay"
      titleId="ch-01"
      meta="7 ngày qua"
      legend={chartLegend}
      empty={
        <>
          <p className="at-empty__title">Chưa có dữ liệu</p>
          <p className="at-empty__text">Dữ liệu sẽ hiện sau lượt phát đầu tiên.</p>
        </>
      }
    />
  );
}
