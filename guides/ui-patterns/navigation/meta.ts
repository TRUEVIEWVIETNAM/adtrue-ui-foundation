import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "navigation",
  kind: "ui-pattern",
  title: "Navigation",
  summary: { vi: "Sidebar trên máy tính, drawer hoặc bottom nav trên điện thoại, breadcrumb và tabs.", en: "Sidebar on desktop, drawer or bottom nav on phones, breadcrumb and tabs." },
  components: ["app-shell", "sidebar", "topbar", "bottom-nav", "breadcrumb", "tabs"],
  related: ["foundation/layout", "foundation/responsive", "ui-pattern/degraded-experiences"],
  examples: [
    { id: "sidebar", file: "sidebar.html", title: { vi: "Sidebar với mục đang chọn", en: "Sidebar with the current item" }, kind: "do" },
    { id: "topbar-menu", file: "topbar-menu.html", title: { vi: "Nút mở drawer có nhãn", en: "Drawer button with a label" }, kind: "do" },
    { id: "bottom-nav", file: "bottom-nav.html", title: { vi: "Bottom nav: bốn đích chính và \"Thêm\"", en: "Bottom nav: four main destinations and \"Thêm\"" }, kind: "do" },
    { id: "breadcrumb", file: "breadcrumb.html", title: { vi: "Breadcrumb", en: "Breadcrumb" }, kind: "do" },
    { id: "tabs-links", file: "tabs-links.html", title: { vi: "Tabs là link, chạy không cần JS", en: "Link tabs that work without JS" }, kind: "do" },
    { id: "bottom-nav-too-many", file: "bottom-nav-too-many.html", title: { vi: "Bottom nav bảy mục", en: "Bottom nav with seven items" }, kind: "dont", breaks: [], why: { vi: "Bảy mục chia bề ngang điện thoại thành ô quá hẹp, nhãn bị cắt và khó chạm trúng; quá năm mục thì dùng drawer hoặc mục \"Thêm\".", en: "Seven items split the phone width into cells too narrow to read or hit; past five, use the drawer or a \"Thêm\" item." } },
    { id: "bottom-nav-icons-only", file: "bottom-nav-icons-only.html", title: { vi: "Bottom nav chỉ có icon", en: "Icon-only bottom nav" }, kind: "dont", breaks: [], why: { vi: "Icon một mình không đủ nói đích đến là gì; người dùng phải đoán, nhãn chỉ có trong aria-label thì người nhìn không thấy.", en: "An icon alone does not say where it leads; people have to guess, and a label kept only in aria-label is invisible to sighted users." } },
    { id: "menu-no-label", file: "menu-no-label.html", title: { vi: "Nút mở drawer không có nhãn", en: "Drawer button without a label" }, kind: "dont", breaks: ["AT-ARIA-01"], why: { vi: "Trình đọc màn hình chỉ đọc được \"liên kết\", không biết nút này mở menu.", en: "Screen readers announce only \"link\" and cannot tell it opens the menu." } },
  ],
};
export default meta;
