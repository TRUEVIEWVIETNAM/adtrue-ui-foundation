import { Select } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <label htmlFor="se-1">Khu vực</label>
      <Select id="se-1">
        <option>Hà Nội</option>
        <option>TP.HCM</option>
        <option>Đà Nẵng</option>
      </Select>
    </>
  );
}
