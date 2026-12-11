import { SkipLink } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <SkipLink href="#sk-main3" data-at-longtext="">Bỏ qua thanh điều hướng và tới thẳng nội dung chính của trang</SkipLink>
      <div id="sk-main3"><p>Nội dung chính.</p></div>
    </>
  );
}
