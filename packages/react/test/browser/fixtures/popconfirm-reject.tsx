import { Popconfirm } from "@adtrue/react";

export default function Fixture() {
  return <Popconfirm trigger="Gỡ" title="Gỡ video khỏi playlist?" confirmLabel="Gỡ" onConfirm={() => Promise.reject(new Error("Mất kết nối, thử lại"))} />;
}
