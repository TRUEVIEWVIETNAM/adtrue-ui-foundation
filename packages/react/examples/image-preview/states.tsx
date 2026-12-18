import { ADTRUE_UI_BASE } from "@adtrue/icons";
import { Grid, MediaImage, MediaPreviewFrame, MediaThumb, MediaTitle, Prose, Stack } from "@adtrue/react";

const asset = (f: string) => `${ADTRUE_UI_BASE}/examples/image-preview/assets/${f}`;

export default function Example() {
  return (
    <Stack>
      <Prose><p>Một ảnh: ảnh chụp màn hình phát, không có nút trước / sau.</p></Prose>
      <Grid cols={4}>
        <MediaThumb>
          <MediaPreviewFrame href={asset("photo-6.svg")} previewGroup="proof"><MediaImage src={asset("photo-6.svg")} alt="Ảnh chụp màn hình LED 01 lúc 08:30" /></MediaPreviewFrame>
          <MediaTitle>LED 01 · Sảnh chính, 08:30 24/11/2026</MediaTitle>
        </MediaThumb>
      </Grid>
      <Prose><p>Ảnh gốc không tải được (ảnh thứ hai): dialog báo lỗi và vẫn cho mở ảnh gốc.</p></Prose>
      <Grid cols={4}>
        <MediaThumb>
          <MediaPreviewFrame href={asset("photo-3.svg")} previewGroup="broken"><MediaImage src={asset("photo-3.svg")} alt="Menu đồ uống mùa hè nền xanh ngọc" /></MediaPreviewFrame>
          <MediaTitle>Menu đồ uống mùa hè.png</MediaTitle>
        </MediaThumb>
        <MediaThumb>
          <MediaPreviewFrame href={asset("deleted-original.png")} previewGroup="broken"><MediaImage src={asset("photo-5.svg")} alt="Giờ mở cửa dịp lễ nền đỏ" /></MediaPreviewFrame>
          <MediaTitle>Giờ mở cửa dịp lễ (bản gốc đã xoá).png</MediaTitle>
        </MediaThumb>
      </Grid>
    </Stack>
  );
}
