import { Button, ButtonGroup } from "@adtrue/react";

export default function Example() {
  return (
    <ButtonGroup label="Kích thước">
      <Button size="sm">Nhỏ</Button>
      <Button size="sm" disabled>Vừa</Button>
    </ButtonGroup>
  );
}
