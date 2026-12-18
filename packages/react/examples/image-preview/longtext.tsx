import { ADTRUE_UI_BASE } from "@adtrue/icons";
import { Grid, MediaImage, MediaPreviewFrame, MediaThumb, MediaTitle } from "@adtrue/react";

const asset = (f: string) => `${ADTRUE_UI_BASE}/examples/image-preview/assets/${f}`;

export default function Example() {
  return (
    <Grid cols={4}>
      <MediaThumb>
        <MediaPreviewFrame href={asset("photo-1.svg")} previewGroup="long"><MediaImage src={asset("photo-1.svg")} alt="Banner Tết 2027 nền tím" /></MediaPreviewFrame>
        <MediaTitle data-at-longtext="">Banner chương trình khuyến mãi Tết Nguyên đán 2027 cho toàn bộ màn hình LED khu vực Hà Nội và TP.HCM (bản cuối đã duyệt).png</MediaTitle>
      </MediaThumb>
      <MediaThumb>
        <MediaPreviewFrame href={asset("photo-2.svg")} previewGroup="long"><MediaImage src={asset("photo-2.svg")} alt="Khuyến mãi cuối tuần nền xanh biển" /></MediaPreviewFrame>
        <MediaTitle data-at-longtext="">Khuyến mãi cuối tuần dành cho khách hàng thành viên hạng vàng tại tất cả trung tâm thương mại.png</MediaTitle>
      </MediaThumb>
    </Grid>
  );
}
