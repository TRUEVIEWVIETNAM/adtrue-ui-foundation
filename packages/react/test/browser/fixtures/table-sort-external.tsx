import { useState } from "react";
import { DataTable, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "@adtrue/react";

declare global {
  interface Window { __sorts: { column: string; direction: string }[] }
}

const data = [
  { id: "r1", name: "Charlie" },
  { id: "r2", name: "Alpha" },
  { id: "r3", name: "Bravo" },
];

/** Parent owns the order: the table reports sort requests instead of moving React's rows. */
export default function Fixture() {
  const [dir, setDir] = useState<"ascending" | "descending" | null>(null);
  window.__sorts ??= [];
  const rows = dir ? [...data].sort((a, b) => a.name.localeCompare(b.name) * (dir === "ascending" ? 1 : -1)) : data;
  return (
    <DataTable onSortChange={(s) => { window.__sorts.push(s); setDir(s.direction); }}>
      <Table>
        <TableHead>
          <TableRow><TableHeaderCell column="name" sort={dir ?? "none"} sortHref="?sort=name">Tên</TableHeaderCell></TableRow>
        </TableHead>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.id} id={r.id}><TableCell column="name" label="Tên">{r.name}</TableCell></TableRow>
          ))}
        </TableBody>
      </Table>
    </DataTable>
  );
}
