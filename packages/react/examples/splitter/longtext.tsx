import { Splitter, SplitterPane } from "@adtrue/react";
import { PlaylistDetail, PlaylistList } from "../_shared/playlists";

export default function Example() {
  return (
    <Splitter defaultSize={30} handleLabel="Đổi độ rộng danh sách playlist">
      <SplitterPane id="sp-long" label="Danh sách playlist" data-at-longtext=""><PlaylistList long /></SplitterPane>
      <SplitterPane label="Nội dung playlist"><PlaylistDetail /></SplitterPane>
    </Splitter>
  );
}
