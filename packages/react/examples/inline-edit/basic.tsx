import { InlineEdit } from "@adtrue/react";

export default function Example() {
  return <InlineEdit value="Khuyến mãi Tết" label="Tên playlist" name="name" editHref="playlists/12/edit" formAction="playlists/12/rename" required maxLength={80} />;
}
