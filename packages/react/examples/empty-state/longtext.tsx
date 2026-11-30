import { Button, EmptyState } from "@adtrue/react";
import { Icon } from "@adtrue/icons";

export default function Example() {
  return (
    <EmptyState
      icon={<Icon name="queue_music" size={40} />}
      title={<span data-at-longtext="">Trống</span>}
      description="Tạo playlist đầu tiên để bắt đầu lên lịch phát."
      actions={<Button asChild variant="primary"><a href="#">Tạo playlist</a></Button>}
    />
  );
}
