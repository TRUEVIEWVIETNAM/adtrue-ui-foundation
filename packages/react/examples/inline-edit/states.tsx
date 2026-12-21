import { DescriptionDetail, DescriptionList, DescriptionRow, DescriptionTerm, InlineEdit } from "@adtrue/react";

const common = { label: "Tên playlist", name: "name", required: true, maxLength: 80 } as const;

export default function Example() {
  return (
    <DescriptionList>
      <DescriptionRow><DescriptionTerm>Có thể sửa</DescriptionTerm><DescriptionDetail><InlineEdit {...common} value="Khuyến mãi Tết" editHref="playlists/12/edit" formAction="playlists/12/rename" /></DescriptionDetail></DescriptionRow>
      <DescriptionRow><DescriptionTerm>Bị khoá</DescriptionTerm><DescriptionDetail><InlineEdit {...common} value="Playlist mặc định" formAction="playlists/13/rename" disabled /></DescriptionDetail></DescriptionRow>
      <DescriptionRow><DescriptionTerm>Chỉ xem</DescriptionTerm><DescriptionDetail><InlineEdit {...common} value="Playlist hệ thống" readOnly /></DescriptionDetail></DescriptionRow>
      <DescriptionRow><DescriptionTerm>Lỗi</DescriptionTerm><DescriptionDetail><InlineEdit {...common} value="Khuyến mãi hè" editHref="playlists/14/edit" formAction="playlists/14/rename" draft="Khuyến mãi Tết" error="Tên đã tồn tại." errorId="ie-err" /></DescriptionDetail></DescriptionRow>
      <DescriptionRow><DescriptionTerm>Đang lưu</DescriptionTerm><DescriptionDetail><InlineEdit {...common} value="Khuyến mãi hè" editHref="playlists/16/edit" formAction="playlists/16/rename" draft="Khuyến mãi hè 2027" loading /></DescriptionDetail></DescriptionRow>
    </DescriptionList>
  );
}
