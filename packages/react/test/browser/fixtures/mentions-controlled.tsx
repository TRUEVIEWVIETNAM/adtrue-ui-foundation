import { useState } from "react";
import { Button, Mentions } from "@adtrue/react";

declare global {
  interface Window { __values: unknown[] }
}

const PEOPLE = [{ id: "u-12", name: "Nguyễn Minh An", description: "Kế hoạch · Hà Nội" }];

export default function Fixture() {
  window.__values ??= [];
  const [text, setText] = useState("");
  return (
    <>
      <Mentions id="mnc" name="comment" people={PEOPLE} value={text} onChange={setText} onMentionsChange={(ids) => window.__values.push(ids)} />
      <Button onClick={() => setText("Không nhắc ai")}>Đặt lại</Button>
    </>
  );
}
