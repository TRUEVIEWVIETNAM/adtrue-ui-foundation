import { BottomNav } from "@adtrue/react";

export default function Example() {
  return (
    <BottomNav
      aria-label="Điều hướng chính"
      items={[
        { href: "#", label: "Tổng quan", icon: "layout-dashboard", current: true },
        { href: "#", label: "Màn hình", icon: "device-desktop", badge: 2 },
        { href: "#", label: "Media", icon: "photo-video" },
        { href: "#", label: "Báo cáo", icon: "chart-bar" },
        { href: "#", label: "Thêm", icon: "dots" },
      ]}
    />
  );
}
