import { useState } from "react";
import { TreeSelect } from "@adtrue/react";

const items = [{ value: "media", label: "Media", children: [{ value: "2026", label: "2026", children: [{ value: "tet", label: "Tết" }] }] }];

export default function Fixture() {
  const [value, setValue] = useState("2026");
  return (
    <>
      <button type="button" id="outside" onClick={() => setValue("tet")}>Đổi</button>
      <TreeSelect single id="tss" name="folder" label="Thư mục" items={items} value={value} onValueChange={setValue} />
    </>
  );
}
