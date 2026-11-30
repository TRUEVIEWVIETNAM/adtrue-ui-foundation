import { ADTRUE_UI_BASE } from "@adtrue/icons";
import { Grid, MediaBadge, MediaFrame, MediaImage, MediaThumb, MediaTitle } from "@adtrue/react";

export default function Example() {
  return (
    <Grid cols={3}>
      <MediaThumb shape="square">
        <MediaFrame><MediaImage src={`${ADTRUE_UI_BASE}/brand/logo.png`} alt="Ảnh xem trước" /><MediaBadge>00:15</MediaBadge></MediaFrame>
        <MediaTitle data-at-longtext="">Khuyến mãi Tết 2027.mp4</MediaTitle>
      </MediaThumb>
      <MediaThumb shape="portrait">
        <MediaFrame><MediaImage src={`${ADTRUE_UI_BASE}/brand/logo.png`} alt="Ảnh xem trước" /><MediaBadge>00:15</MediaBadge></MediaFrame>
        <MediaTitle data-at-longtext="">Khuyến mãi Tết 2027.mp4</MediaTitle>
      </MediaThumb>
    </Grid>
  );
}
