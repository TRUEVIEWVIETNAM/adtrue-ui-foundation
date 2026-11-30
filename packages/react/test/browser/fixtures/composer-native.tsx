import { Composer } from "@adtrue/react";

declare global {
  interface Window { __submits: boolean[] }
}

/** No onSubmit: the form must post natively. A document listener records whether it was cancelled, then stops the navigation. */
export default function Fixture() {
  if (!window.__submits) {
    window.__submits = [];
    document.addEventListener("submit", (e) => {
      window.__submits.push(e.defaultPrevented);
      e.preventDefault();
    });
  }
  return <Composer id="cn" label="Câu hỏi cho trợ lý" />;
}
