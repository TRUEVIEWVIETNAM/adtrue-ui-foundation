import { DescriptionDetail, DescriptionList, DescriptionRow, DescriptionTerm } from "@adtrue/react";

export default function Example() {
  return (
    <DescriptionList>
      <DescriptionRow><DescriptionTerm>Mã màn hình</DescriptionTerm><DescriptionDetail>LED-HN-001</DescriptionDetail></DescriptionRow>
      <DescriptionRow><DescriptionTerm>Vị trí</DescriptionTerm><DescriptionDetail data-at-longtext="">Vincom Bà Triệu</DescriptionDetail></DescriptionRow>
      <DescriptionRow><DescriptionTerm>Độ phân giải</DescriptionTerm><DescriptionDetail>1920 × 1080</DescriptionDetail></DescriptionRow>
    </DescriptionList>
  );
}
