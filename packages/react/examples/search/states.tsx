import { Search } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <Search label="Tìm màn hình" inputProps={{ placeholder: "Tìm màn hình…", defaultValue: "Vincom" }} />
      <Search label="Từ khoá đã lưu" inputProps={{ defaultValue: "Vincom", readOnly: true }} />
      <Search label="Tìm lỗi" inputProps={{ "aria-label": "Tìm theo mã", defaultValue: "#@!", "aria-invalid": true }} />
      <Search label="Tìm đã khoá" inputProps={{ placeholder: "Tìm màn hình…", disabled: true }} />
      <Search label="Tìm chiến dịch" loading inputProps={{ placeholder: "Tìm chiến dịch…", defaultValue: "Tết" }} />
    </>
  );
}
