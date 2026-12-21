import { EmptyState, List, ListBody, ListItem, ListMeta, ListTitle, Prose, Skeleton, SkeletonGroup } from "@adtrue/react";
import { LoadError } from "../_shared/data-states";

export default function Example() {
  return (
    <>
    <List role="listbox" aria-label="Chọn playlist">
      <ListItem role="option" aria-selected="true" tabIndex={0}><ListBody><ListTitle>Đang chọn</ListTitle><ListMeta>12 video</ListMeta></ListBody></ListItem>
      <ListItem role="option" aria-selected="false" tabIndex={-1}><ListBody><ListTitle>Chưa chọn</ListTitle><ListMeta>4 video</ListMeta></ListBody></ListItem>
    </List>
    <Prose><h3>Rỗng</h3></Prose>
    <EmptyState title="Chưa có playlist nào" description="Tạo playlist để gom video phát theo lịch." />
    <Prose><h3>Đang tải</h3></Prose>
    <SkeletonGroup label="Đang tải playlist"><Skeleton variant="text" /><Skeleton variant="text" /><Skeleton variant="text" /><Skeleton variant="text" /></SkeletonGroup>
    <Prose><h3>Lỗi tải</h3></Prose>
    <LoadError title="Không tải được playlist">Kiểm tra kết nối rồi thử lại.</LoadError>
    </>
  );
}
