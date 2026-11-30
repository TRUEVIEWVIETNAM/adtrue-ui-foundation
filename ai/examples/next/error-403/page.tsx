import { DemoError } from "../_ui/demo-error";

export const metadata = { title: "403 · Không có quyền truy cập · AdTRUE" };

export default function Page() {
  return <DemoError code={403} title="Không có quyền truy cập" text="Tài khoản của bạn chưa được cấp quyền xem trang này. Liên hệ quản trị viên công ty." />;
}
