import { Progress, ProgressLabel } from "@adtrue/react";

export default function Example() {
  return (
    <>
      <ProgressLabel id="pg-l" data-at-longtext="">Đang tải</ProgressLabel>
      <Progress value={60} aria-labelledby="pg-l" />
    </>
  );
}
