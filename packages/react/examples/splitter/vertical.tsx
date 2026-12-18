import { Splitter, SplitterPane } from "@adtrue/react";
import { PlaylistDetail, PlaylistList } from "../_shared/playlists";

export default function Example() {
  return (
    <Splitter vertical defaultSize={60} height="480px" handleLabel="Đổi chiều cao lịch phát">
      <SplitterPane id="sp-schedule" label="Lịch phát"><PlaylistList /></SplitterPane>
      <SplitterPane label="Xem trước"><PlaylistDetail /></SplitterPane>
    </Splitter>
  );
}
