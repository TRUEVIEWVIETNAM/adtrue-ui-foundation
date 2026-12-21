import { BottomNav } from "@adtrue/react";

export default function Example() {
  return (
    <BottomNav
      aria-label="Điều hướng chính"
      items={[
        { href: "#", label: "Tổng quan", icon: "layout-dashboard" },
        { href: "#", label: "Màn hình", icon: "device-desktop", badge: "99+" },
        { role: "link", "aria-disabled": "true", label: "Media", icon: "photo-video" },
        { href: "#", label: "Báo cáo", icon: "chart-bar", current: true },
        { href: "#", label: "Thêm", icon: "dots" },
      ]}
    />
  );
}
