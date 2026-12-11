import { SkipLink } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <SkipLink href="#sk-main2" />
      <SkipLink href="#sk-nav2">Tới điều hướng chính</SkipLink>
      <nav id="sk-nav2" aria-label="Điều hướng chính"><p>Điều hướng</p></nav>
      <div id="sk-main2"><p>Một trang có thể có hai liên kết bỏ qua: tới nội dung và tới điều hướng.</p></div>
    </>
  );
}
