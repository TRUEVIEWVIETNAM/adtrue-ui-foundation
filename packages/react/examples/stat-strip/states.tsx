import { Stat, StatDelta, StatLabel, StatStrip, StatTotal, StatValue } from "@adtrue/react";

export default function Example() {
  return (
    <StatStrip>
      <Stat><StatLabel>Màn hình online</StatLabel><StatValue>2 <StatTotal>/ 43</StatTotal></StatValue><StatDelta trend="up">+1 so với hôm qua</StatDelta></Stat>
      <Stat><StatLabel>Phát thành công</StatLabel><StatValue>100%</StatValue><StatDelta>64 lượt phát</StatDelta></Stat>
      <Stat><StatLabel>Đạt kế hoạch phát</StatLabel><StatValue>1,4%</StatValue><StatDelta trend="down">223 / 15.442 lượt</StatDelta></Stat>
      <Stat><StatLabel data-at-longtext="">Lỗi phát</StatLabel><StatValue>0</StatValue><StatDelta>Không đổi</StatDelta></Stat>
    </StatStrip>
  );
}
