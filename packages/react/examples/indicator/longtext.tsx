import { Indicator } from "@adtrue/react";

export default function Example() {
  return (
    <p className="at-stack at-stack--row at-stack--gap-4">
      <Indicator label="99+" color="danger" labelText="Hơn 99 thông báo mới">
        <span className="at-avatar" aria-label="Nguyễn An" role="img">NA</span>
      </Indicator>
      <span data-at-longtext="">Thông báo của hệ thống quản lý màn hình</span>
    </p>
  );
}
