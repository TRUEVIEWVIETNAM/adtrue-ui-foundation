import { Tag } from "@adtrue/react";

export default function Example() {
  return (
    <Tag removeLabel="Bỏ bộ lọc" labelProps={{ "data-at-longtext": "" } as React.HTMLAttributes<HTMLSpanElement>}>Hà Nội</Tag>
  );
}
