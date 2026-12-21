import { Stack, Transfer } from "@adtrue/react";
import { screens } from "../_shared/screens";

const three = [screens[0], screens[1], screens[4]];
const videos = [
  { value: "tet-15s", label: "Tết 2027 · 15 giây" },
  { value: "he-30s", label: "Khuyến mãi hè · 30 giây" },
];

export default function Example() {
  return (
    <Stack gap={6}>
      <Transfer name="screens[]" label="Màn hình của chiến dịch" noun="màn hình" items={three} error="Chọn ít nhất một màn hình." errorId="tf-err" />
      <Transfer name="videos[]" label="Video của playlist (đang phát, không sửa được)" noun="video" items={videos} defaultValue={["tet-15s"]} disabled />
      <Transfer name="screens[]" label="Màn hình (đang tải kết quả tìm)" noun="màn hình" items={[screens[0]]} defaultValue={["led-hn-001"]} remote loading />
    </Stack>
  );
}
