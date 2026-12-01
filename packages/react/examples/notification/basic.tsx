import { Notification } from "@adtrue/react";

export default function Example() {
  return (
    <Notification color="success" icon="check" title="Đã đồng bộ" withCloseButton>
      120 màn hình đã nhận lịch phát mới.
    </Notification>
  );
}
