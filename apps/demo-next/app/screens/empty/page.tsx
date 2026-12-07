import { Button, EmptyState } from "@adtrue/react";
import { DemoShell, Header, Icon } from "../_ui/shell";

export const metadata = { title: "Playlists · AdTRUE" };

export default function Page() {
  return (
    <DemoShell current="form" crumb="Danh sách trống">
      <Header title="Playlists" />
      <EmptyState
        icon={<Icon name="playlist" size={40} />}
        title="Chưa có playlist"
        description="Tạo playlist đầu tiên để bắt đầu lên lịch phát cho màn hình."
        actions={<><Button asChild variant="filled"><a href="form">Tạo playlist</a></Button><Button asChild variant="subtle" color="gray"><a href="#">Xem hướng dẫn</a></Button></>}
      />
    </DemoShell>
  );
}
