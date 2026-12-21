import { Popconfirm, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack direction="row" gap={3}>
      <Popconfirm trigger="Huỷ lịch" title="Huỷ lịch phát 18:00–20:00?" titleId="pc-s1-t" text="Có thể thêm lại khung giờ này sau." confirmLabel="Huỷ lịch" tone="primary" formAction="#" />
      <Popconfirm trigger="Gỡ" title="Gỡ video khỏi playlist?" titleId="pc-s2-t" text="Video vẫn còn trong thư viện." confirmLabel="Gỡ" formAction="#" defaultOpen loading loadingLabel="Đang gỡ" />
    </Stack>
  );
}
