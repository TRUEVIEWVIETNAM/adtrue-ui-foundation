import { FormField, FormFieldError, RadioCard, RadioCardGroup, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={4}>
      <RadioCardGroup legend="Gói dịch vụ">
        <RadioCard name="plan" value="basic" title="Cơ bản" description="Tối đa 10 màn hình." />
        <RadioCard name="plan" value="pro" disabled title="Chuyên nghiệp" description="Không đổi được khi đang có chiến dịch chạy." />
        <RadioCard name="plan" value="enterprise" defaultChecked disabled title="Doanh nghiệp" description="Gói hiện tại; đổi gói qua bộ phận kinh doanh." />
      </RadioCardGroup>
      <RadioCardGroup legend="Gói hiện tại (chỉ đọc)" readOnly>
        <RadioCard name="plan-ro" value="basic" title="Cơ bản" description="Tối đa 10 màn hình." />
        <RadioCard name="plan-ro" value="pro" defaultChecked title="Chuyên nghiệp" description="Tối đa 100 màn hình." />
      </RadioCardGroup>
      <FormField>
        <RadioCardGroup legend="Chu kỳ thanh toán" invalid aria-describedby="rc-err">
          <RadioCard name="cycle" value="month" required title="Hằng tháng" description="Thanh toán đầu mỗi tháng." />
          <RadioCard name="cycle" value="year" title="Hằng năm" description="Giảm 15% so với trả theo tháng." />
        </RadioCardGroup>
        <FormFieldError id="rc-err">Chọn một chu kỳ thanh toán.</FormFieldError>
      </FormField>
    </Stack>
  );
}
