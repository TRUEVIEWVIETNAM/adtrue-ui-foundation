import { Indicator } from "@adtrue/react";

export default function Example() {
  return (
    <p className="at-stack at-stack--row at-stack--gap-6">
      <Indicator processing labelText="Đang đồng bộ"><span className="at-avatar" aria-label="Nguyễn An" role="img">NA</span></Indicator>
      <Indicator label="!" color="warning" position="top-start" labelText="Cần chú ý"><span className="at-avatar" aria-label="Nguyễn An" role="img">NA</span></Indicator>
      <Indicator color="gray" position="bottom-start" labelText="Ngoại tuyến"><span className="at-avatar" aria-label="Nguyễn An" role="img">NA</span></Indicator>
    </p>
  );
}
