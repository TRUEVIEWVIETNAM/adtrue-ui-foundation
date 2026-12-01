import { Accordion, AccordionItem } from "@adtrue/react";

export default function Example() {
  return (
    <Accordion multiple defaultValue="rules">
      <AccordionItem value="rules" title={<span data-at-longtext="">Quy định về nội dung quảng cáo hiển thị trên màn hình ngoài trời tại các trung tâm thương mại và sân bay</span>}>
        Nội dung phải tuân thủ quy định quảng cáo hiện hành và được đối tác chủ màn hình chấp thuận trước khi phát.
      </AccordionItem>
    </Accordion>
  );
}
