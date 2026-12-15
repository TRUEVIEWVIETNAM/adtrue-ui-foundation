import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "principles",
  kind: "foundation",
  title: "Principles",
  summary: {
    vi: "Bảy nguyên tắc của design language AdTRUE, mỗi nguyên tắc kèm lý do để tự suy ra màn hình chưa có.",
    en: "The seven principles of the AdTRUE design language, each with its reason, so you can build screens the foundation does not ship.",
  },
  components: ["card", "badge", "button", "form-field", "input", "select", "icon-button", "sidebar"],
  related: ["foundation/layout", "foundation/responsive", "foundation/content", "ui-pattern/navigation", "ui-pattern/forms"],
  examples: [
    { id: "flat-card", file: "flat-card.html", title: { vi: "Thẻ phẳng, chỉ có viền", en: "Flat card, border only" }, kind: "do" },
    {
      id: "gradient-strip", file: "gradient-strip.html", title: { vi: "Dải gradient ở đầu sidebar", en: "Gradient strip at the top of the sidebar" }, kind: "dont",
      breaks: ["AT-STYLE-01", "AT-COLOR-04"],
      why: { vi: "Dải gradient sáu màu đã bị bỏ ở mọi sản phẩm; gradient chỉ còn trong logo.", en: "The six-colour gradient strip is removed in every product; the only gradient left is inside the logo." },
    },
    { id: "status-light", file: "status-light.html", title: { vi: "Nền nhạt cho trạng thái, đậm cho cái cần nổi", en: "Light tints for states, filled for what must stand out" }, kind: "do" },
    {
      id: "status-all-filled", file: "status-all-filled.html", title: { vi: "Mọi badge đều đậm", en: "Every badge filled" }, kind: "dont", breaks: [],
      why: { vi: "Khi mọi thứ đều đậm thì không còn gì nổi bật, và lỗi thật bị chìm giữa các trạng thái bình thường.", en: "When everything is filled nothing stands out, and the real error drowns among ordinary states." },
    },
    { id: "one-action", file: "one-action.html", title: { vi: "Một hành động chính", en: "One main action" }, kind: "do" },
    {
      id: "two-main-actions", file: "two-main-actions.html", title: { vi: "Ba nút đậm cạnh nhau", en: "Three filled buttons side by side" }, kind: "dont", breaks: [],
      why: { vi: "Ba nút cùng nặng thì người dùng phải đọc hết mới biết bấm nút nào, và nút Huỷ màu đỏ trông như một thao tác nguy hiểm.", en: "Three equally heavy buttons force people to read them all before acting, and a red Cancel looks like a dangerous action." },
    },
    {
      id: "color-no-variant", file: "color-no-variant.html", title: { vi: "Màu không có biến thể", en: "Colour without a variant" }, kind: "dont", breaks: ["AT-VARIANT-01"],
      why: { vi: "Màu và biến thể là hai trục; thiếu biến thể thì nút không biết vẽ thế nào.", en: "Colour and variant are two axes; without a variant the button does not know how to draw." },
    },
    { id: "icon-toolbar", file: "icon-toolbar.html", title: { vi: "Điều hướng có viền, ghép nhóm; menu ⋮ trong suốt ở cuối", en: "Outlined, grouped navigation; a transparent ⋮ menu at the end" }, kind: "do" },
    {
      id: "icon-toolbar-flat", file: "icon-toolbar-flat.html", title: { vi: "Ba nút icon trong suốt ngang hàng", en: "Three transparent icon buttons in a row" }, kind: "dont", breaks: [],
      why: { vi: "Ba icon trong suốt như nhau không cho biết nút nào chuyển giữa các bản ghi, nút nào mở menu.", en: "Three equal transparent icons do not say which ones move between records and which one opens a menu." },
    },
    { id: "density-default", file: "density-default.html", title: { vi: "Cỡ mặc định: control 36px, chữ 14px", en: "Default sizes: 36px controls, 14px text" }, kind: "do" },
    {
      id: "density-cramped", file: "density-cramped.html", title: { vi: "Ép nhỏ bằng style riêng", en: "Squeezed with inline styles" }, kind: "dont",
      breaks: ["AT-STYLE-01", "AT-TYPE-02", "AT-SPACE-01"],
      why: { vi: "Chữ 11px và ô cao 22px khó đọc, khó bấm, và lệch khỏi mọi màn hình khác.", en: "11px text and 22px fields are hard to read and hit, and no longer match any other screen." },
    },
    { id: "filter-form", file: "filter-form.html", title: { vi: "Bộ lọc là một form GET", en: "A filter is a GET form" }, kind: "do" },
    {
      id: "filter-js-only", file: "filter-js-only.html", title: { vi: "Bộ lọc chỉ chạy khi có JavaScript", en: "A filter that needs JavaScript" }, kind: "dont", breaks: [],
      why: { vi: "Nút kiểu button không nằm trong form nên khi script lỗi hoặc chưa tải xong, bấm Lọc không có tác dụng.", en: "A type=button outside a form does nothing while the script is loading or broken." },
    },
    { id: "vietnamese-ui", file: "vietnamese-ui.html", title: { vi: "Chữ giao diện tiếng Việt", en: "Vietnamese interface text" }, kind: "do" },
    {
      id: "english-ui", file: "english-ui.html", title: { vi: "Chữ giao diện tiếng Anh", en: "English interface text" }, kind: "dont", breaks: [],
      why: { vi: "Người dùng AdTRUE làm việc bằng tiếng Việt; chỉ tên component trong tài liệu mới giữ tiếng Anh.", en: "AdTRUE users work in Vietnamese; only component names in the docs stay English." },
    },
    { id: "icon-labelled", file: "icon-labelled.html", title: { vi: "Nút icon có nhãn", en: "Icon buttons with a label" }, kind: "do" },
    {
      id: "icon-unlabelled", file: "icon-unlabelled.html", title: { vi: "Nút icon không nhãn", en: "Icon buttons without a label" }, kind: "dont", breaks: ["AT-ARIA-01"],
      why: { vi: "Trình đọc màn hình chỉ đọc được \"nút\", không biết nút sửa hay xoá.", en: "Screen readers announce only \"button\", not whether it edits or deletes." },
    },
  ],
};
export default meta;
