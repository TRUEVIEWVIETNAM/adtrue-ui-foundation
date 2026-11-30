import { Skeleton, SkeletonGroup } from "@adtrue/react";

export default function Example() {
  return (
    <SkeletonGroup label="Đang tải">
      <Skeleton variant="text" />
      <p data-at-longtext="">Đang tải</p>
    </SkeletonGroup>
  );
}
