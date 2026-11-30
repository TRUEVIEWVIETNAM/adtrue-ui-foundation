import { Toast, Toaster } from "@adtrue/react";

export default function Example() {
  return (
    <Toaster>
      <Toast status="warning" textProps={{ "data-at-longtext": "" } as React.HTMLAttributes<HTMLParagraphElement>}>Cảnh báo</Toast>
    </Toaster>
  );
}
