import { Splitter, SplitterPane } from "@adtrue/react";

declare global {
  interface Window { __values: number[] }
}

export default function Fixture() {
  window.__values ??= [];
  return (
    <Splitter size={40} onSizeChange={(v) => window.__values.push(v)} handleLabel="Đổi độ rộng danh sách playlist">
      <SplitterPane label="Danh sách playlist" id="spc-list">Danh sách</SplitterPane>
      <SplitterPane label="Nội dung playlist">Nội dung</SplitterPane>
    </Splitter>
  );
}
