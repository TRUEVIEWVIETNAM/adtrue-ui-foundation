import { Button, ButtonGroup } from "@adtrue/react";

export default function Example() {
  return (
    <ButtonGroup label="Kích thước">
      <Button variant="secondary" size="sm">Nhỏ</Button>
      <Button variant="secondary" size="sm" disabled>Vừa</Button>
    </ButtonGroup>
  );
}
