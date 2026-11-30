import { DemoError } from "../_ui/demo-error";

export const metadata = { title: "500 · Hệ thống đang gặp lỗi · AdTRUE" };

export default function Page() {
  return <DemoError code={500} title="Hệ thống đang gặp lỗi" text="Chúng tôi đã ghi nhận lỗi. Thử lại sau ít phút." />;
}
