import { Indicator } from "@adtrue/react";

export default function Example() {
  return (
    <p className="at-stack at-stack--row at-stack--gap-6">
      <Indicator label={3} color="danger" labelText="3 thông báo mới"><span className="at-avatar" aria-label="Nguyễn An" role="img">NA</span></Indicator>
      <Indicator color="success" position="bottom-end" labelText="Đang trực tuyến"><span className="at-avatar" aria-label="Nguyễn An" role="img">NA</span></Indicator>
    </p>
  );
}
