import { Button, EmptyState } from "@adtrue/react";
import { Icon } from "@adtrue/icons";

export default function Example() {
  return (
    <EmptyState
      icon={<Icon name="queue_music" size={40} />}
      title="Không tìm thấy màn hình"
      description="Thử bỏ bớt bộ lọc."
      actions={<Button asChild variant="primary"><a href="#">Tạo playlist</a></Button>}
    />
  );
}
