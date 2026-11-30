import { Button, ButtonGroup } from "@adtrue/react";

export default function Example() {
  return (
    <ButtonGroup label="Xuất báo cáo">
      <Button variant="secondary">CSV</Button>
      <Button variant="secondary">Excel</Button>
      <Button variant="secondary">PDF</Button>
    </ButtonGroup>
  );
}
