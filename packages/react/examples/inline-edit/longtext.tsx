import { InlineEdit } from "@adtrue/react";

const name = "Chiến dịch Tết Nguyên Đán 2027 · Vincom Bà Triệu, Vincom Royal City và Aeon Mall Long Biên";

export default function Example() {
  return <InlineEdit value={name} label="Tên playlist" name="name" editHref="playlists/15/edit" formAction="playlists/15/rename" required maxLength={80} valueProps={{ "data-at-longtext": "" }} />;
}
