import { Chart, Prose } from "@adtrue/react";
import { Skeleton, SkeletonGroup } from "@adtrue/react";
import type { ReactNode } from "react";
import { chartLegend } from "../_shared/chart";
import { LoadError } from "../_shared/data-states";

/** Chart has no slot for a skeleton or an error: the frame is written out (spec §8, no new React props). */
function Frame({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section className="at-chart at-card" aria-labelledby={id}>
      <header className="at-chart__header"><h2 className="at-chart__title" id={id}>Lượt phát hôm nay</h2><span className="at-chart__meta">7 ngày qua</span></header>
      {children}
    </section>
  );
}

export default function Example() {
  return (
    <>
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
    <Prose><h3>Đang tải</h3></Prose>
    <Frame id="ch-sk"><SkeletonGroup label="Đang tải biểu đồ" className="at-chart__empty"><Skeleton variant="block" /></SkeletonGroup></Frame>
    <Prose><h3>Lỗi tải</h3></Prose>
    <Frame id="ch-err"><div className="at-chart__empty"><LoadError title="Không tải được biểu đồ">Máy chủ báo cáo đang bận. Thử lại sau ít phút.</LoadError></div></Frame>
    </>
  );
}
