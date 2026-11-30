import { ConversationItem, ConversationList } from "@adtrue/react";

export default function Example() {
  return (
    <ConversationList>
      <ConversationItem href="#" title="Liệt kê tất cả màn hình ở Vincom Bà Triệu tầng hầm khu B đang phát playlist Khuyến mãi cuối năm 2026" time="09:12" current titleProps={{ "data-at-longtext": "" } as object} />
      <ConversationItem href="#" title="Báo cáo lượt phát tuần 47" time="Hôm qua" />
    </ConversationList>
  );
}
