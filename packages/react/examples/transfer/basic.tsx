import { Transfer } from "@adtrue/react";
import { screens } from "../_shared/screens";

export default function Example() {
  return <Transfer name="screens[]" label="Màn hình của chiến dịch" noun="màn hình" items={screens} defaultValue={["led-hn-001", "kiosk-hn-012", "led-dn-001"]} />;
}
