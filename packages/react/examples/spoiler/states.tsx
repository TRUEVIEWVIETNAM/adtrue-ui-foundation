import { Spoiler } from "@adtrue/react";

export default function Example() {
  return (
    <Spoiler maxHeight={120} hideLabel="Ẩn bớt">
      <p>Nội dung ngắn: không cần nút.</p>
    </Spoiler>
  );
}
