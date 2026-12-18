import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "global-header",
  kind: "ui-pattern",
  title: "Global header",
  summary: { vi: "Topbar 56px: thứ tự cố định của ngữ cảnh, tìm kiếm, nút icon và menu tài khoản; giới hạn số nút; cách thu gọn trên điện thoại.", en: "The 56px topbar: the fixed order of context, search, icon buttons and the account menu; how many buttons fit; how it shrinks on phones." },
  components: ["topbar", "app-shell", "search", "command-palette", "indicator", "dropdown-menu", "color-scheme", "breadcrumb", "alert"],
  related: ["ui-pattern/navigation", "ui-pattern/dialogs", "scenario/search", "foundation/layout"],
  examples: [
    { id: "topbar-account", file: "topbar-account.html", title: { vi: "Topbar có ngữ cảnh trái và menu tài khoản", en: "Topbar with left context and account menu" }, kind: "do" },
    { id: "topbar-order", file: "topbar-order.html", title: { vi: "Thứ tự cố định: tìm kiếm, trợ lý, thông báo, trợ giúp, tài khoản", en: "Fixed order: search, assistant, notifications, help, account" }, kind: "do", interactive: true },
    { id: "environment-strip", file: "environment-strip.html", title: { vi: "Dải môi trường mảnh phía trên topbar, topbar giữ màu", en: "A thin environment strip above the topbar, which keeps its colors" }, kind: "do", interactive: true },
    { id: "topbar-bare-logout", file: "topbar-bare-logout.html", title: { vi: "Topbar trống bên trái và trải email / Đăng xuất ra ngoài", en: "Empty left topbar with bare email and sign-out button" }, kind: "dont", breaks: ["AT-TOPBAR-01"], why: { vi: "Để trống bên trái khiến mất ngữ cảnh ứng dụng, còn trải email và nút Đăng xuất ra thanh trên làm chật topbar trên màn hẹp; đặt tên công ty/breadcrumb bên trái và gom tài khoản + Đăng xuất vào menu tài khoản (at-menu--end).", en: "Leaving the left side empty hides product context, and placing raw email and sign-out controls directly on the bar crowds narrow screens; keep company/breadcrumb on the left and put user info and sign-out inside an account menu (at-menu--end)." } },
    { id: "topbar-too-many", file: "topbar-too-many.html", title: { vi: "Bảy nút icon trước menu tài khoản", en: "Seven icon buttons before the account menu" }, kind: "dont", breaks: [], why: { vi: "Hàng icon dài không ai nhớ nút nào làm gì, và trên màn hẹp chúng đẩy tiêu đề ra ngoài. Giữ tối đa bốn nút, phần còn lại vào menu tài khoản; đổi công ty cũng nằm trong menu tài khoản.", en: "Nobody remembers what each icon in a long row does, and on narrow screens they push the title out. Keep at most four, put the rest in the account menu; switching company lives there too." } },
  ],
};
export default meta;
