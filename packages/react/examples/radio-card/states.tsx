import { RadioCard, RadioCardGroup } from "@adtrue/react";

export default function Example() {
  return (
    <RadioCardGroup legend="Gói dịch vụ">
      <RadioCard name="plan" value="basic" title="Cơ bản" description="Tối đa 10 màn hình." />
      <RadioCard name="plan" value="pro" disabled title="Chuyên nghiệp" description="Không đổi được khi đang có chiến dịch chạy." />
      <RadioCard name="plan" value="enterprise" defaultChecked disabled title="Doanh nghiệp" description="Gói hiện tại; đổi gói qua bộ phận kinh doanh." />
    </RadioCardGroup>
  );
}
