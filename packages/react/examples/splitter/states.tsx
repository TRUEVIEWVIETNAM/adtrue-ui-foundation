import { Splitter, SplitterPane, Stack } from "@adtrue/react";
import { PlaylistDetail, PlaylistList } from "../_shared/playlists";

export default function Example() {
  return (
    <Stack gap={6}>
      <Splitter defaultSize={40} persist="playlists" handleLabel="Đổi độ rộng danh sách playlist (nhớ độ rộng)">
        <SplitterPane id="sp-saved" label="Danh sách playlist (nhớ độ rộng)"><PlaylistList /></SplitterPane>
        <SplitterPane label="Nội dung playlist"><PlaylistDetail /></SplitterPane>
      </Splitter>
      <Splitter defaultSize={30} disabled handleLabel="Đổi độ rộng danh sách playlist (đang khoá)">
        <SplitterPane id="sp-locked" label="Danh sách playlist (cố định)"><PlaylistList /></SplitterPane>
        <SplitterPane label="Nội dung playlist"><PlaylistDetail /></SplitterPane>
      </Splitter>
    </Stack>
  );
}
