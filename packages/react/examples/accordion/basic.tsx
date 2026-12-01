import { Accordion, AccordionItem } from "@adtrue/react";

export default function Example() {
  return (
    <Accordion defaultValue="schedule">
      <AccordionItem value="schedule" title="Màn hình phát theo lịch thế nào?">Mỗi màn hình phát playlist theo khung giờ trong lịch phát.</AccordionItem>
      <AccordionItem value="review" title="Khi nào nội dung được duyệt?">Nội dung được duyệt trong 24 giờ làm việc.</AccordionItem>
      <AccordionItem value="cancel" title="Có thể huỷ chiến dịch không?">Có, trước giờ bắt đầu phát.</AccordionItem>
    </Accordion>
  );
}
