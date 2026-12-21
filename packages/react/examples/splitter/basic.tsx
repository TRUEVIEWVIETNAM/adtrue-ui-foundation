import { Splitter, SplitterPane } from "@adtrue/react";
import { PlaylistDetail, PlaylistList } from "../_shared/playlists";

export default function Example() {
  return (
    <Splitter defaultSize={40} handleLabel="Đổi độ rộng danh sách playlist">
      <SplitterPane id="sp-list" label="Danh sách playlist"><PlaylistList /></SplitterPane>
      <SplitterPane label="Nội dung playlist"><PlaylistDetail /></SplitterPane>
    </Splitter>
  );
}
