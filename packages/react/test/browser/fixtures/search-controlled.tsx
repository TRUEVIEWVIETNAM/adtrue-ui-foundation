import { useState } from "react";
import { Search } from "@adtrue/react";

declare global {
  interface Window { __q: string }
}

export default function Fixture() {
  const [q, setQ] = useState("");
  window.__q = q;
  return <Search label="Tìm" inputProps={{ value: q, onChange: (e) => setQ(e.target.value) }} />;
}
