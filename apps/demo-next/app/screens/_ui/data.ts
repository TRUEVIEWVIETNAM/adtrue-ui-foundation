/** Fake DOOH data shared by the demo screens (same strings as apps/demo-html). */
export type Tone = "success" | "warning" | "danger" | "info";
export interface ScreenRow { name: string; group: string; tone: Tone; text: string; plays: number }

export const ATTENTION: ScreenRow[] = [
  { name: "Vincom Bà Triệu · LED 01", group: "Hà Nội", tone: "danger", text: "Offline 3 giờ", plays: 0 },
  { name: "Aeon Tân Phú · Kiosk 03", group: "TP.HCM", tone: "warning", text: "Lỗi file", plays: 87 },
  { name: "Big C Đà Nẵng · LCD 12", group: "Miền Trung", tone: "danger", text: "Offline 25 phút", plays: 412 },
  { name: "Trung tâm thương mại Vincom Bà Triệu · LED 02 tầng hầm khu B (lối vào thang cuốn)", group: "Hà Nội", tone: "warning", text: "Sắp hết dung lượng", plays: 1204 },
];
export const ALL_SCREENS: ScreenRow[] = [
  ...ATTENTION,
  { name: "Royal City · LCD 04", group: "Hà Nội", tone: "success", text: "Online", plays: 2310 },
  { name: "Lotte Mart Q7 · LED 02", group: "TP.HCM", tone: "success", text: "Online", plays: 1980 },
];

/** 1204 → "1.204" (vi-VN grouping). */
export const num = (n: number) => n.toLocaleString("vi-VN");
