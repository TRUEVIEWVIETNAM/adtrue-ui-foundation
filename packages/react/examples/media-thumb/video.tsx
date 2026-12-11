import { ADTRUE_UI_BASE } from "@adtrue/icons";
import { Grid, MediaAudio, MediaFrame, MediaStatus, MediaThumb, MediaTitle, MediaVideo } from "@adtrue/react";

export default function Example() {
  return (
    <Grid cols={3}>
      <MediaThumb>
        <MediaFrame><MediaVideo aria-label="Xem trước Khuyến mãi Tết 2027.mp4" poster={`${ADTRUE_UI_BASE}/brand/logo.png`} controls preload="none" /></MediaFrame>
        <MediaTitle>Khuyến mãi Tết 2027.mp4</MediaTitle>
      </MediaThumb>
      <MediaThumb shape="audio">
        <MediaFrame><MediaAudio aria-label="Nghe thử Nhạc nền sảnh.mp3" controls preload="none" /></MediaFrame>
        <MediaTitle>Nhạc nền sảnh.mp3</MediaTitle>
      </MediaThumb>
      <MediaThumb status="processing">
        <MediaFrame><MediaStatus /></MediaFrame>
        <MediaTitle>Video sự kiện.mov</MediaTitle>
      </MediaThumb>
      <MediaThumb status="error">
        <MediaFrame><MediaStatus status="error" /></MediaFrame>
        <MediaTitle>Clip lỗi.avi</MediaTitle>
      </MediaThumb>
    </Grid>
  );
}
