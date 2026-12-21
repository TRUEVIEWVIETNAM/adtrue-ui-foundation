import { AILabel, FormField, FormFieldControl, FormFieldLabel, Input, Stack, Textarea } from "@adtrue/react";

export default function Example() {
  return (
    <Stack>
      <FormField ai>
        <Stack direction="row" gap={1}>
          <FormFieldLabel htmlFor="ai-desc">Mô tả chiến dịch</FormFieldLabel>
          <AILabel size="sm"><p>Trợ lý AI viết gợi ý từ tên chiến dịch và danh sách màn hình. Khi bạn sửa, nhãn AI sẽ mất.</p><p>Hãy kiểm tra lại trước khi dùng.</p></AILabel>
        </Stack>
        <FormFieldControl><Textarea id="ai-desc" rows={3} defaultValue="Chiến dịch Khuyến mãi Tết phát 15 giây mỗi lượt trên 12 màn hình tại Hà Nội, từ 20/01 đến 10/02/2027." /></FormFieldControl>
      </FormField>
      <FormField>
        <FormFieldLabel htmlFor="ai-name">Tên chiến dịch</FormFieldLabel>
        <FormFieldControl><Input id="ai-name" defaultValue="Khuyến mãi Tết" /></FormFieldControl>
      </FormField>
      <Stack direction="row" gap={1}>
        <span>Trả lời của trợ lý</span>
        <AILabel><p>Câu trả lời do trợ lý AI tạo từ dữ liệu của công ty bạn.</p><p>Hãy kiểm tra lại trước khi dùng.</p></AILabel>
      </Stack>
    </Stack>
  );
}
