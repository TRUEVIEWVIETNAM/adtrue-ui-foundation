import { ADTRUE_UI_BASE } from "@adtrue/icons";
import { Grid, MediaImage, MediaPreviewFrame, MediaThumb, MediaTitle } from "@adtrue/react";

const asset = (f: string) => `${ADTRUE_UI_BASE}/examples/image-preview/assets/${f}`;
const photos = [
  ["Banner Tết 2027.png", "Banner Tết 2027 nền tím"],
  ["Khuyến mãi cuối tuần.png", "Khuyến mãi cuối tuần nền xanh biển"],
  ["Menu đồ uống mùa hè.png", "Menu đồ uống mùa hè nền xanh ngọc"],
  ["Lịch chiếu tháng 1.png", "Lịch chiếu tháng 1 nền cam"],
  ["Giờ mở cửa dịp lễ.png", "Giờ mở cửa dịp lễ nền đỏ"],
  ["Poster dọc sảnh chính.png", "Poster dọc cho màn sảnh chính"],
  ["Thông báo bảo trì thang máy.png", "Thông báo bảo trì thang máy nền xám"],
  ["Ưu đãi thành viên.png", "Ưu đãi thành viên nền tím nhạt"],
];

export default function Example() {
  return (
    <Grid cols={4}>
      {photos.map(([name, alt], i) => (
        <MediaThumb key={name}>
          <MediaPreviewFrame href={asset(`photo-${i + 1}.svg`)} previewGroup="library"><MediaImage src={asset(`photo-${i + 1}.svg`)} alt={alt} /></MediaPreviewFrame>
          <MediaTitle>{name}</MediaTitle>
        </MediaThumb>
      ))}
    </Grid>
  );
}
