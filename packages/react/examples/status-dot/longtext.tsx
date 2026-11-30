import { StatusDot } from "@adtrue/react";

export default function Example() {
  return (
    <StatusDot status="danger" textProps={{ "data-at-longtext": "" } as React.HTMLAttributes<HTMLSpanElement>}>Offline</StatusDot>
  );
}
