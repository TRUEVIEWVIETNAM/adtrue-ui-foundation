import type { Bilingual, ComponentMeta, RefName } from "./types";

/** One component of Ant Design or Carbon and where it stands in AdTRUE UI (spec 2026-12-17-missing-components-design.md §1.2). */
export interface CatalogRow {
  source: "ant" | "carbon";
  name: string;
  status: "have" | "3a" | "3b" | "3c" | "3d" | "3e" | "dropped";
  /** The AdTRUE component, for status "have". */
  adtrue?: string;
  /** Why it is dropped. */
  reason?: Bilingual;
}

/** Components added from step 3: each must have refs (catalog.test.ts). */
export const STEP3_COMPONENTS: readonly string[] = ["link", "text", "inline-loading", "result", "toggletip", "popconfirm", "inline-edit", "transfer", "tree-select", "cascader", "splitter", "back-to-top", "ai-label", "image-preview", "event-calendar", "color-picker", "mentions"];

export const CATALOG: CatalogRow[] = [
  { source: "ant", name: "Button", status: "have", adtrue: "button" },
  { source: "ant", name: "FloatButton.BackTop", status: "have", adtrue: "back-to-top" },
  { source: "ant", name: "FloatButton", status: "dropped", reason: { vi: "Nút nổi kiểu app di động không hợp màn quản trị; nút lên đầu trang dùng Back to top.", en: "App-style floating buttons do not fit admin screens; use Back to top to return to the top." } },
  { source: "ant", name: "Typography.Text", status: "have", adtrue: "text" },
  { source: "ant", name: "Typography.Link", status: "have", adtrue: "link" },
  { source: "ant", name: "Typography.Paragraph", status: "have", adtrue: "prose" },
  { source: "ant", name: "Typography.Title", status: "dropped", reason: { vi: "Tiêu đề đã có page-header, card__title và at-prose; không cần component Title riêng.", en: "Headings are covered by page-header, card__title and at-prose; no separate Title component." } },
  { source: "ant", name: "Typography (editable)", status: "have", adtrue: "inline-edit" },
  { source: "ant", name: "Divider", status: "have", adtrue: "divider" },
  { source: "ant", name: "Flex", status: "have", adtrue: "stack" },
  { source: "ant", name: "Grid", status: "have", adtrue: "grid" },
  { source: "ant", name: "Layout", status: "have", adtrue: "app-shell" },
  { source: "ant", name: "Space", status: "have", adtrue: "stack" },
  { source: "ant", name: "Splitter", status: "have", adtrue: "splitter" },
  { source: "ant", name: "Anchor", status: "have", adtrue: "section-nav" },
  { source: "ant", name: "Breadcrumb", status: "have", adtrue: "breadcrumb" },
  { source: "ant", name: "Dropdown", status: "have", adtrue: "dropdown-menu" },
  { source: "ant", name: "Menu", status: "have", adtrue: "sidebar" },
  { source: "ant", name: "Pagination", status: "have", adtrue: "pagination" },
  { source: "ant", name: "Steps", status: "have", adtrue: "stepper" },
  { source: "ant", name: "Tabs", status: "have", adtrue: "tabs" },
  { source: "ant", name: "AutoComplete", status: "have", adtrue: "combobox" },
  { source: "ant", name: "Cascader", status: "have", adtrue: "cascader" },
  { source: "ant", name: "Checkbox", status: "have", adtrue: "checkbox" },
  { source: "ant", name: "ColorPicker", status: "have", adtrue: "color-picker" },
  { source: "ant", name: "DatePicker", status: "have", adtrue: "date-picker" },
  { source: "ant", name: "DatePicker.RangePicker", status: "have", adtrue: "date-range-picker" },
  { source: "ant", name: "Form", status: "have", adtrue: "form-field" },
  { source: "ant", name: "Input", status: "have", adtrue: "input" },
  { source: "ant", name: "Input.Password", status: "have", adtrue: "password-input" },
  { source: "ant", name: "Input.OTP", status: "have", adtrue: "pin-input" },
  { source: "ant", name: "InputNumber", status: "have", adtrue: "number-input" },
  { source: "ant", name: "Mentions", status: "have", adtrue: "mentions" },
  { source: "ant", name: "Radio", status: "have", adtrue: "radio" },
  { source: "ant", name: "Rate", status: "dropped", reason: { vi: "Chưa có màn AdTRUE nào cần chấm sao.", en: "No AdTRUE screen rates items with stars." } },
  { source: "ant", name: "Select", status: "have", adtrue: "select" },
  { source: "ant", name: "Select (multiple)", status: "have", adtrue: "multi-select" },
  { source: "ant", name: "Slider", status: "have", adtrue: "slider" },
  { source: "ant", name: "Switch", status: "have", adtrue: "switch" },
  { source: "ant", name: "TimePicker", status: "have", adtrue: "time-picker" },
  { source: "ant", name: "Transfer", status: "have", adtrue: "transfer" },
  { source: "ant", name: "TreeSelect", status: "have", adtrue: "tree-select" },
  { source: "ant", name: "Upload", status: "have", adtrue: "file-upload" },
  { source: "ant", name: "Avatar", status: "have", adtrue: "avatar" },
  { source: "ant", name: "Badge", status: "have", adtrue: "badge" },
  { source: "ant", name: "Calendar", status: "have", adtrue: "event-calendar" },
  { source: "ant", name: "Card", status: "have", adtrue: "card" },
  { source: "ant", name: "Carousel", status: "dropped", reason: { vi: "Sản phẩm không có màn xem trước playlist chạy lần lượt.", en: "No AdTRUE screen plays a playlist preview in turn." } },
  { source: "ant", name: "Collapse", status: "have", adtrue: "accordion" },
  { source: "ant", name: "Descriptions", status: "have", adtrue: "description-list" },
  { source: "ant", name: "Empty", status: "have", adtrue: "empty-state" },
  { source: "ant", name: "Image", status: "have", adtrue: "image-preview" },
  { source: "ant", name: "List", status: "have", adtrue: "list" },
  { source: "ant", name: "Popover", status: "have", adtrue: "popover" },
  { source: "ant", name: "QRCode", status: "dropped", reason: { vi: "Chưa có màn AdTRUE nào cần mã QR.", en: "No AdTRUE screen needs a QR code." } },
  { source: "ant", name: "Segmented", status: "have", adtrue: "segmented" },
  { source: "ant", name: "Statistic", status: "have", adtrue: "metric" },
  { source: "ant", name: "Table", status: "have", adtrue: "table" },
  { source: "ant", name: "Table (expandable rows)", status: "have", adtrue: "table" },
  { source: "ant", name: "Table (column settings)", status: "have", adtrue: "table" },
  { source: "ant", name: "Table (summary row)", status: "have", adtrue: "table" },
  { source: "ant", name: "Tag", status: "have", adtrue: "tag" },
  { source: "ant", name: "Timeline", status: "have", adtrue: "timeline" },
  { source: "ant", name: "Tooltip", status: "have", adtrue: "tooltip" },
  { source: "ant", name: "Tour", status: "dropped", reason: { vi: "Sản phẩm không có màn hướng dẫn lần đầu; gợi ý tính năng mới dùng Toggletip hoặc Alert.", en: "AdTRUE has no first-run walkthrough; point out a new feature with a Toggletip or an Alert." } },
  { source: "ant", name: "Tree", status: "have", adtrue: "tree" },
  { source: "ant", name: "Alert", status: "have", adtrue: "alert" },
  { source: "ant", name: "Drawer", status: "have", adtrue: "drawer" },
  { source: "ant", name: "Message", status: "have", adtrue: "toast" },
  { source: "ant", name: "Modal", status: "have", adtrue: "dialog" },
  { source: "ant", name: "Notification", status: "have", adtrue: "notification" },
  { source: "ant", name: "Popconfirm", status: "have", adtrue: "popconfirm" },
  { source: "ant", name: "Progress", status: "have", adtrue: "progress" },
  { source: "ant", name: "Result", status: "have", adtrue: "result" },
  { source: "ant", name: "Skeleton", status: "have", adtrue: "skeleton" },
  { source: "ant", name: "Spin", status: "have", adtrue: "spinner" },
  { source: "ant", name: "Watermark", status: "dropped", reason: { vi: "Chưa có màn AdTRUE nào cần watermark.", en: "No AdTRUE screen needs a watermark." } },
  { source: "ant", name: "Masonry", status: "dropped", reason: { vi: "Chưa có màn AdTRUE nào cần bố cục masonry; dùng grid.", en: "No AdTRUE screen needs a masonry layout; use grid." } },
  { source: "ant", name: "Affix", status: "dropped", reason: { vi: "Dùng position: sticky của CSS, không cần component.", en: "Use CSS position: sticky; no component needed." } },
  { source: "ant", name: "Icon", status: "dropped", reason: { vi: "Icon nằm trong gói @adtrue/icons (Tabler), không phải component CSS.", en: "Icons live in @adtrue/icons (Tabler), not a CSS component." } },
  { source: "ant", name: "App", status: "dropped", reason: { vi: "Tiện ích kỹ thuật của React, không phải component giao diện.", en: "A React technical utility, not a UI component." } },
  { source: "ant", name: "ConfigProvider", status: "dropped", reason: { vi: "Tiện ích kỹ thuật của React, không phải component giao diện.", en: "A React technical utility, not a UI component." } },
  { source: "ant", name: "Util", status: "dropped", reason: { vi: "Tiện ích kỹ thuật của React, không phải component giao diện.", en: "A React technical utility, not a UI component." } },
  { source: "carbon", name: "Accordion", status: "have", adtrue: "accordion" },
  { source: "carbon", name: "AI label", status: "have", adtrue: "ai-label" },
  { source: "carbon", name: "Breadcrumb", status: "have", adtrue: "breadcrumb" },
  { source: "carbon", name: "Button", status: "have", adtrue: "button" },
  { source: "carbon", name: "Checkbox", status: "have", adtrue: "checkbox" },
  { source: "carbon", name: "Code snippet", status: "have", adtrue: "code-block" },
  { source: "carbon", name: "Combo box", status: "have", adtrue: "combobox" },
  { source: "carbon", name: "Contained list", status: "have", adtrue: "list" },
  { source: "carbon", name: "Content switcher", status: "have", adtrue: "segmented" },
  { source: "carbon", name: "Data table", status: "have", adtrue: "table" },
  { source: "carbon", name: "Date picker", status: "have", adtrue: "date-picker" },
  { source: "carbon", name: "Dropdown", status: "have", adtrue: "select" },
  { source: "carbon", name: "File uploader", status: "have", adtrue: "file-upload" },
  { source: "carbon", name: "Fluid form", status: "dropped", reason: { vi: "Chưa có màn AdTRUE nào dùng form có nhãn nằm trong ô.", en: "No AdTRUE screen uses labels inside the field." } },
  { source: "carbon", name: "Form", status: "have", adtrue: "form-field" },
  { source: "carbon", name: "Inline loading", status: "have", adtrue: "inline-loading" },
  { source: "carbon", name: "Link", status: "have", adtrue: "link" },
  { source: "carbon", name: "List", status: "have", adtrue: "list" },
  { source: "carbon", name: "Loading", status: "have", adtrue: "spinner" },
  { source: "carbon", name: "Menu", status: "have", adtrue: "dropdown-menu" },
  { source: "carbon", name: "Menu buttons", status: "have", adtrue: "dropdown-menu" },
  { source: "carbon", name: "Modal", status: "have", adtrue: "dialog" },
  { source: "carbon", name: "Multiselect", status: "have", adtrue: "multi-select" },
  { source: "carbon", name: "Notification", status: "have", adtrue: "alert" },
  { source: "carbon", name: "Number input", status: "have", adtrue: "number-input" },
  { source: "carbon", name: "Overflow menu", status: "have", adtrue: "dropdown-menu" },
  { source: "carbon", name: "Pagination", status: "have", adtrue: "pagination" },
  { source: "carbon", name: "Popover", status: "have", adtrue: "popover" },
  { source: "carbon", name: "Progress bar", status: "have", adtrue: "progress" },
  { source: "carbon", name: "Progress indicator", status: "have", adtrue: "stepper" },
  { source: "carbon", name: "Radio button", status: "have", adtrue: "radio" },
  { source: "carbon", name: "Search", status: "have", adtrue: "search" },
  { source: "carbon", name: "Select", status: "have", adtrue: "select" },
  { source: "carbon", name: "Skeleton", status: "have", adtrue: "skeleton" },
  { source: "carbon", name: "Slider", status: "have", adtrue: "slider" },
  { source: "carbon", name: "Structured list", status: "have", adtrue: "table" },
  { source: "carbon", name: "Tabs", status: "have", adtrue: "tabs" },
  { source: "carbon", name: "Tag", status: "have", adtrue: "tag" },
  { source: "carbon", name: "Text area", status: "have", adtrue: "textarea" },
  { source: "carbon", name: "Text input", status: "have", adtrue: "input" },
  { source: "carbon", name: "Tile", status: "have", adtrue: "card" },
  { source: "carbon", name: "Time picker", status: "have", adtrue: "time-picker" },
  { source: "carbon", name: "Toggle", status: "have", adtrue: "switch" },
  { source: "carbon", name: "Toggletip", status: "have", adtrue: "toggletip" },
  { source: "carbon", name: "Tooltip", status: "have", adtrue: "tooltip" },
  { source: "carbon", name: "Tree view", status: "have", adtrue: "tree" },
  { source: "carbon", name: "UI shell header", status: "have", adtrue: "topbar" },
  { source: "carbon", name: "UI shell left panel", status: "have", adtrue: "sidebar" },
  { source: "carbon", name: "UI shell right panel", status: "have", adtrue: "app-shell" },
];

/** Errors where the catalog and the registry disagree; [] when they match. */
/** The names in one `refs` entry, as a list. */
export function refNames(v: RefName | undefined): string[] {
  return v === undefined ? [] : Array.isArray(v) ? v : [v];
}

export function validateCatalog(components: ComponentMeta[], catalog: CatalogRow[]): string[] {
  const byName = new Map(components.map((c) => [c.name, c]));
  const errors: string[] = [];
  for (const r of catalog) {
    const key = `${r.source}:${r.name}`;
    if (r.status === "have") {
      const c = r.adtrue ? byName.get(r.adtrue) : undefined;
      if (!c) errors.push(`${key}: "have" needs an existing adtrue component (got ${r.adtrue ?? "none"})`);
      else if (c.refs?.[r.source] && !refNames(c.refs[r.source]).includes(r.name)) errors.push(`${key}: ${c.name}.refs.${r.source} is "${refNames(c.refs[r.source]).join(" / ")}"`);
    } else if (r.status === "dropped") {
      if (!r.reason) errors.push(`${key}: "dropped" needs a reason`);
    } else {
      const c = components.find((x) => refNames(x.refs?.[r.source]).includes(r.name));
      if (c) errors.push(`${key}: ${c.name} now exists; change the row to "have"`);
    }
  }
  return errors;
}
