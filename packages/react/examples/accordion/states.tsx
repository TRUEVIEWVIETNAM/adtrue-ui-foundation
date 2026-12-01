import { Accordion, AccordionItem } from "@adtrue/react";

export default function Example() {
  return (
    <Accordion multiple defaultValue={["a", "b"]}>
      <AccordionItem value="a" title="Mở sẵn">Nhiều mục có thể mở cùng lúc khi không có data-at-accordion="single".</AccordionItem>
      <AccordionItem value="b" title="Mục thứ hai">Cũng mở được.</AccordionItem>
    </Accordion>
  );
}
