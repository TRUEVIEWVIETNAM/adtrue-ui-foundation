import { InlineEdit } from "@adtrue/react";

export default function Fixture() {
  return <InlineEdit value="Khuyến mãi Tết" label="Tên playlist" editHref="/playlists/12/edit" name="name" onSave={() => Promise.reject(new Error("Tên đã tồn tại"))} />;
}
