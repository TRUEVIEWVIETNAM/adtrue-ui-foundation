import { InlineEdit, Table, TableCaption, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "@adtrue/react";

const rows = [
  { id: 21, name: "Khuyến mãi Tết", videos: 12 },
  { id: 22, name: "Giờ vàng tối", videos: 8 },
];

export default function Example() {
  return (
    <div className="at-table-wrap">
    <Table>
      <TableCaption className="at-sr-only">Playlist</TableCaption>
      <TableHead>
        <TableRow><TableHeaderCell>Playlist</TableHeaderCell><TableHeaderCell kind="num">Số video</TableHeaderCell></TableRow>
      </TableHead>
      <TableBody>
        {rows.map((r) => (
          <TableRow key={r.id}>
            <TableCell label="Playlist"><InlineEdit value={r.name} label="Tên playlist" name="name" editHref={`playlists/${r.id}/edit`} formAction={`playlists/${r.id}/rename`} required maxLength={80} /></TableCell>
            <TableCell kind="num" label="Số video">{r.videos}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
    </div>
  );
}
