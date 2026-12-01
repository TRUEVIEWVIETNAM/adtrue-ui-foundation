import { Kbd } from "@adtrue/react";

export default function Example() {
  return (
    <p className="at-stack at-stack--row at-stack--gap-3">
      <Kbd size="sm">Esc</Kbd>
      <Kbd>Enter</Kbd>
      <Kbd size="lg">Shift</Kbd>
    </p>
  );
}
