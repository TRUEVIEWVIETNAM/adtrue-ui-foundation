import { EmptyState, Prose, Skeleton, SkeletonGroup, Tree, TreeGroup, TreeLeaf } from "@adtrue/react";
import { LoadError } from "../_shared/data-states";

export default function Example() {
  return (
    <>
    <Tree aria-label="Nhóm màn hình">
      <TreeGroup label="Hà Nội" defaultOpen>
        <TreeLeaf href="#" data-at-longtext="">Vincom Bà Triệu · LED 01</TreeLeaf>
        <TreeLeaf href="#">Royal City · LCD 04</TreeLeaf>
      </TreeGroup>
      <TreeGroup label="TP.HCM">
        <TreeLeaf href="#">Aeon Tân Phú · Kiosk 03</TreeLeaf>
      </TreeGroup>
    </Tree>
    <Prose><h3>Rỗng</h3></Prose>
    <EmptyState title="Chưa có nhóm màn hình" description="Tạo nhóm để quản lý màn hình theo khu vực." />
    <Prose><h3>Đang tải</h3></Prose>
    <SkeletonGroup label="Đang tải nhóm màn hình"><Skeleton variant="text" /><Skeleton variant="text" /><Skeleton variant="text" /><Skeleton variant="text" /><Skeleton variant="text" /></SkeletonGroup>
    <Prose><h3>Lỗi tải</h3></Prose>
    <LoadError title="Không tải được nhóm màn hình">Kiểm tra kết nối rồi thử lại.</LoadError>
    </>
  );
}
