import { Skeleton, SkeletonGroup } from "@adtrue/react";

export default function Example() {
  return (
    <SkeletonGroup label="Đang tải hồ sơ">
      <Skeleton variant="circle" />
      <Skeleton variant="text" />
    </SkeletonGroup>
  );
}
