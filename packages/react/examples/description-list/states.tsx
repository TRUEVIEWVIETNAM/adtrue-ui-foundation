import { DescriptionDetail, DescriptionList, DescriptionRow, DescriptionTerm, EmptyState, Prose, Skeleton } from "@adtrue/react";
import { LoadError } from "../_shared/data-states";

export default function Example() {
  return (
    <>
    <DescriptionList>
      <DescriptionRow><DescriptionTerm>Mã màn hình</DescriptionTerm><DescriptionDetail>LED-HN-001</DescriptionDetail></DescriptionRow>
      <DescriptionRow><DescriptionTerm>Vị trí</DescriptionTerm><DescriptionDetail data-at-longtext="">Vincom Bà Triệu</DescriptionDetail></DescriptionRow>
      <DescriptionRow><DescriptionTerm>Độ phân giải</DescriptionTerm><DescriptionDetail>1920 × 1080</DescriptionDetail></DescriptionRow>
    </DescriptionList>
    <Prose><h3>Rỗng</h3></Prose>
    <EmptyState title="Chưa có thông tin màn hình" description="Thông tin hiện sau khi màn hình kết nối lần đầu." />
    <Prose><h3>Đang tải</h3></Prose>
    <DescriptionList aria-busy aria-label="Đang tải thông tin màn hình">
      <DescriptionRow><DescriptionTerm>Mã màn hình</DescriptionTerm><DescriptionDetail><Skeleton variant="text" /></DescriptionDetail></DescriptionRow>
      <DescriptionRow><DescriptionTerm>Vị trí</DescriptionTerm><DescriptionDetail><Skeleton variant="text" /></DescriptionDetail></DescriptionRow>
      <DescriptionRow><DescriptionTerm>Độ phân giải</DescriptionTerm><DescriptionDetail><Skeleton variant="text" /></DescriptionDetail></DescriptionRow>
    </DescriptionList>
    <Prose><h3>Lỗi tải</h3></Prose>
    <LoadError title="Không tải được thông tin màn hình">Kiểm tra kết nối rồi thử lại.</LoadError>
    </>
  );
}
