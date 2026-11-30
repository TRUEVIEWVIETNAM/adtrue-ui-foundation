import { FileUpload, Grid, MediaBadge, MediaFrame, MediaImage, MediaThumb, MediaTitle, Stack } from "@adtrue/react";
import { DemoShell, Header } from "../_ui/shell";

export const metadata = { title: "Thư viện media · AdTRUE" };

const ITEMS: [string, string | null][] = [
  ["Khuyến mãi cuối năm.mp4", "00:15"], ["Logo đối tác.png", null], ["Giới thiệu sản phẩm mới.mp4", "00:30"], ["Lịch khai trương.png", null],
  ["Khuyến mãi Tết 2027 cho toàn bộ chuỗi cửa hàng (bản dọc 9:16).mp4", "00:20"], ["Hướng dẫn thoát hiểm.mp4", "01:00"], ["Menu đồ uống.png", null], ["Quảng cáo đối tác.mp4", "00:10"],
];

export default function Page() {
  return (
    <DemoShell current="media">
      <Header title="Thư viện media" description="128 file · 3,2 GB / 10 GB" />
      <Stack gap={6}>
        <FileUpload id="md-files" name="files" accept="video/mp4,image/png" maxSize={52428800} multiple hint="MP4 hoặc PNG, tối đa 50 MB mỗi file" listLabel="File đang tải lên" />
        <Grid dense>
          {ITEMS.map(([title, badge], i) => (
            <MediaThumb key={title}>
              <MediaFrame><MediaImage src={`assets/thumb-${i + 1}.svg`} alt="" />{badge && <MediaBadge>{badge}</MediaBadge>}</MediaFrame>
              <MediaTitle>{title}</MediaTitle>
            </MediaThumb>
          ))}
        </Grid>
      </Stack>
    </DemoShell>
  );
}
