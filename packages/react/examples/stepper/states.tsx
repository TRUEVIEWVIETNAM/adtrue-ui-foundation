import { Stepper } from "@adtrue/react";

export default function Example() {
  return (
    <Stepper
      aria-label="Tạo chiến dịch"
      current={3}
      steps={["Tải video", "Tạo playlist", "Chọn màn hình", "Lên lịch"]}
    />
  );
}
