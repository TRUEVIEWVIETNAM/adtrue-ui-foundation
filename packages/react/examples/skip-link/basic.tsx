import { SkipLink } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <SkipLink href="#sk-main" />
      <div id="sk-main"><p>Nhấn Tab để thấy liên kết bỏ qua ở góc trên trái.</p></div>
    </>
  );
}
