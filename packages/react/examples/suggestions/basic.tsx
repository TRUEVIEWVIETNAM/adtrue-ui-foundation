import { Suggestion, Suggestions } from "@adtrue/react";

export default function Example() {
  return (
    <Suggestions aria-label="Gợi ý câu hỏi">
      <Suggestion>Màn hình nào đang offline?</Suggestion>
      <Suggestion>Lượt phát hôm nay</Suggestion>
      <Suggestion>Tạo lịch phát mới</Suggestion>
    </Suggestions>
  );
}
