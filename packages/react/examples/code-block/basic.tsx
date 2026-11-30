import { CodeBlock } from "@adtrue/react";

export default function Example() {
  return (
    <CodeBlock id="cb-1" lang="SQL" code={"SELECT screen, COUNT(*) AS plays\nFROM playback\nWHERE day = '2026-11-30'\nGROUP BY screen;"} />
  );
}
