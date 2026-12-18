import { FormField, FormFieldLabel, Mentions } from "@adtrue/react";

const PEOPLE = [
  { id: "u-51", name: "Nguyễn Thị Phương Thảo Hoàng Bảo Ngọc", description: "Phòng Kế hoạch truyền thông và quan hệ khách hàng doanh nghiệp · Hà Nội" },
  { id: "u-07", name: "Trần Thu Hà", description: "Duyệt nội dung · Hà Nội" },
];

export default function Example() {
  return (
    <FormField>
      <FormFieldLabel htmlFor="mn-long" data-at-longtext="">Bình luận cho bộ phận duyệt nội dung về chiến dịch Tết Nguyên Đán 2027 trên hệ thống màn hình LED ngoài trời</FormFieldLabel>
      <Mentions id="mn-long" name="comment" people={PEOPLE} />
    </FormField>
  );
}
