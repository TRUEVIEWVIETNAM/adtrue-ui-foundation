import { Skeleton, SkeletonGroup } from "@adtrue/react";

export default function Example() {
  return (
    <SkeletonGroup label="Đang tải danh sách">
      <Skeleton variant="text" />
      <Skeleton variant="text" />
      <Skeleton variant="block" />
    </SkeletonGroup>
  );
}
