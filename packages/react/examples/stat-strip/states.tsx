import { EmptyState, Prose, Skeleton, Stat, StatDelta, StatLabel, StatStrip, StatTotal, StatValue } from "@adtrue/react";
import { LoadError } from "../_shared/data-states";

export default function Example() {
  return (
    <>
    <StatStrip>
      <Stat><StatLabel>Màn hình online</StatLabel><StatValue>2 <StatTotal>/ 43</StatTotal></StatValue><StatDelta trend="up">+1 so với hôm qua</StatDelta></Stat>
      <Stat><StatLabel>Phát thành công</StatLabel><StatValue>100%</StatValue><StatDelta>64 lượt phát</StatDelta></Stat>
      <Stat><StatLabel>Đạt kế hoạch phát</StatLabel><StatValue>1,4%</StatValue><StatDelta trend="down">223 / 15.442 lượt</StatDelta></Stat>
      <Stat><StatLabel data-at-longtext="">Lỗi phát</StatLabel><StatValue>0</StatValue><StatDelta>Không đổi</StatDelta></Stat>
    </StatStrip>
    <Prose><h3>Rỗng</h3></Prose>
    <EmptyState title="Chưa có số liệu hôm nay" description="Số liệu cập nhật sau lượt phát đầu tiên trong ngày." />
    <Prose><h3>Đang tải</h3></Prose>
    <StatStrip aria-busy aria-label="Đang tải số liệu hôm nay">
        <Stat><StatLabel>Màn hình online</StatLabel><StatValue><Skeleton variant="text" /></StatValue><StatDelta><Skeleton variant="text" /></StatDelta></Stat>
        <Stat><StatLabel>Phát thành công</StatLabel><StatValue><Skeleton variant="text" /></StatValue><StatDelta><Skeleton variant="text" /></StatDelta></Stat>
        <Stat><StatLabel>Đạt kế hoạch phát</StatLabel><StatValue><Skeleton variant="text" /></StatValue><StatDelta><Skeleton variant="text" /></StatDelta></Stat>
        <Stat><StatLabel>Lỗi phát</StatLabel><StatValue><Skeleton variant="text" /></StatValue><StatDelta><Skeleton variant="text" /></StatDelta></Stat>
    </StatStrip>
    <Prose><h3>Lỗi tải</h3></Prose>
    <LoadError title="Không tải được số liệu hôm nay">Kiểm tra kết nối rồi thử lại.</LoadError>
    </>
  );
}
