import { Popconfirm } from "@adtrue/react";

export default function Example() {
  return (
    <Popconfirm
      trigger="Gỡ"
      title={<span data-at-longtext="">Gỡ video khỏi playlist?</span>}
      titleId="pc-l-t"
      text={<span data-at-longtext="">Video vẫn còn trong thư viện.</span>}
      confirmLabel="Gỡ"
      formAction="#"
      defaultOpen
    />
  );
}
