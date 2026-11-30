import { DemoError } from "../_ui/demo-error";

export const metadata = { title: "404 · Không tìm thấy trang · AdTRUE" };

export default function Page() {
  return <DemoError code={404} title="Không tìm thấy trang" text="Đường dẫn có thể đã thay đổi hoặc trang đã bị xoá." />;
}
