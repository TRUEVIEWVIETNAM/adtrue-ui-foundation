import { Alert } from "@adtrue/react";

export default function Example() {
  return (
    <Alert status="warning" title={<span data-at-longtext="">Cảnh báo</span>}>Nội dung.</Alert>
  );
}
