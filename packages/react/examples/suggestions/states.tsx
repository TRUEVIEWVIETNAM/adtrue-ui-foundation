import { Suggestion, Suggestions } from "@adtrue/react";

export default function Example() {
  return (
    <Suggestions aria-label="Gợi ý câu hỏi">
      <Suggestion>Xuất báo cáo tuần này</Suggestion>
      <Suggestion>So với tuần trước</Suggestion>
    </Suggestions>
  );
}
