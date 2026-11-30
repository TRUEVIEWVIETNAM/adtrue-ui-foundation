import { Textarea } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <Textarea aria-label="Lỗi" invalid defaultValue="Quá ngắn" />
      <Textarea aria-label="Khoá" disabled defaultValue="Không sửa được" />
    </>
  );
}
