import { Chip, ChipGroup } from "@adtrue/react";

export default function Example() {
  return (
    <form>
      <ChipGroup legend="Loại màn hình">
        <Chip name="types" value="led" defaultChecked>LED</Chip>
        <Chip name="types" value="lcd">LCD</Chip>
        <Chip name="types" value="kiosk" defaultChecked>Kiosk</Chip>
      </ChipGroup>
    </form>
  );
}
