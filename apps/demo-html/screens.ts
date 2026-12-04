/** The demo screens of spec §7: one entry per screen, each with one or more pages (HTML files in ./screens). */
export type PatternId = "list" | "form" | "detail" | "dashboard" | "settings" | "report" | "empty-error" | "assistant" | "auth";

export interface ScreenPage {
  id: string;
  file: string;
  title: { vi: string; en: string };
}
export interface Screen {
  id: string;
  title: { vi: string; en: string };
  pattern: PatternId;
  pages: ScreenPage[];
}

const page = (id: string, vi: string, en: string): ScreenPage => ({ id, file: `${id}.html`, title: { vi, en } });

export const screens: Screen[] = [
  { id: "login", title: { vi: "Đăng nhập", en: "Sign in" }, pattern: "auth", pages: [page("login", "Đăng nhập", "Sign in"), page("login-id", "Đăng nhập bằng AdTRUE ID", "Sign in with AdTRUE ID")] },
  { id: "dashboard", title: { vi: "Tổng quan", en: "Dashboard" }, pattern: "dashboard", pages: [page("dashboard", "Tổng quan", "Dashboard")] },
  { id: "list", title: { vi: "Danh sách", en: "List" }, pattern: "list", pages: [page("list", "Danh sách màn hình", "Screen list")] },
  { id: "detail", title: { vi: "Chi tiết", en: "Detail" }, pattern: "detail", pages: [page("detail", "Chi tiết màn hình", "Screen detail")] },
  { id: "form", title: { vi: "Form tạo / sửa", en: "Create / edit form" }, pattern: "form", pages: [page("form", "Tạo playlist", "New playlist")] },
  { id: "settings", title: { vi: "Cài đặt", en: "Settings" }, pattern: "settings", pages: [page("settings", "Cài đặt", "Settings")] },
  { id: "report", title: { vi: "Báo cáo", en: "Report" }, pattern: "report", pages: [page("report", "Báo cáo lượt phát", "Playback report")] },
  { id: "media", title: { vi: "Thư viện media", en: "Media library" }, pattern: "list", pages: [page("media", "Thư viện media", "Media library")] },
  {
    id: "states",
    title: { vi: "Trang trống và trang lỗi", en: "Empty and error pages" },
    pattern: "empty-error",
    pages: [
      page("empty", "Trang trống", "Empty page"),
      page("error-403", "403 · Không có quyền", "403 · Forbidden"),
      page("error-404", "404 · Không tìm thấy", "404 · Not found"),
      page("error-500", "500 · Lỗi máy chủ", "500 · Server error"),
    ],
  },
  {
    id: "assistant",
    title: { vi: "Trợ lý AI", en: "AI assistant" },
    pattern: "assistant",
    pages: [page("assistant", "Trang trợ lý", "Assistant page"), page("assistant-panel", "Panel trợ lý trên trang Tổng quan", "Assistant panel on the dashboard")],
  },
];

export const screenPages: ScreenPage[] = screens.flatMap((s) => s.pages);
