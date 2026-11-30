import { Stepper } from "@adtrue/react";

export default function Example() {
  return (
    <Stepper
      aria-label="Tạo chiến dịch"
      current={0}
      steps={[<span data-at-longtext="">Tải video</span>, "Tạo playlist", "Chọn màn hình", "Lên lịch"]}
    />
  );
}
