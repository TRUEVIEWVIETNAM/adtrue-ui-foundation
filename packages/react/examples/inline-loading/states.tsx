import { InlineLoading } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <p><InlineLoading status="loading">Đang lưu…</InlineLoading></p>
      <p><InlineLoading status="success">Đã lưu lúc 14:30</InlineLoading></p>
      <p><InlineLoading status="error">Không lưu được. Thử lại sau ít phút.</InlineLoading></p>
    </>
  );
}
