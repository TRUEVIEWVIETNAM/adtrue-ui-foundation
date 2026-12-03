import type { GuideMeta } from "../../../tools/guides/src/types";

const meta: GuideMeta = {
  id: "search",
  kind: "scenario",
  title: "Search",
  summary: { vi: "Tìm một bản ghi bằng chữ gõ vào: nói tìm được theo gì, nhắc lại từ khoá, không bao giờ để kết quả trống không lối ra.", en: "Find a record by typed text: say what can be searched, echo the query, never leave an empty result without a way out." },
  components: ["search", "list", "badge", "empty-state", "button", "stack"],
  related: ["ui-pattern/empty-states", "scenario/filter", "ui-pattern/data-tables"],
  examples: [
    { id: "named-search", file: "named-search.html", title: { vi: "Ô tìm có tên và nói tìm theo gì", en: "A named search that says what it matches" }, kind: "do" },
    { id: "no-result-echo", file: "no-result-echo.html", title: { vi: "Không có kết quả: nhắc lại từ khoá, gợi ý bước tiếp", en: "No results: echo the query, suggest the next step" }, kind: "do" },
    { id: "unnamed-search", file: "unnamed-search.html", title: { vi: "Ô tìm không có role và tên", en: "Search without a role and a name" }, kind: "dont", breaks: ["AT-ARIA-01"], why: { vi: "Trình đọc màn hình không thấy vùng tìm kiếm, và \"Tìm…\" không nói tìm được theo tên, mã hay khách hàng.", en: "Screen readers miss the search landmark, and \"Tìm…\" does not say whether it matches name, code or client." } },
    { id: "bare-no-result", file: "bare-no-result.html", title: { vi: "\"Không tìm thấy kết quả\" trơ trọi", en: "A bare \"No results\"" }, kind: "dont", breaks: [], why: { vi: "Không nhắc lại từ khoá nên người dùng không thấy mình gõ sai, và không có bước tiếp theo.", en: "Without the query people cannot spot their typo, and there is no next step." } },
    { id: "campaign-search", file: "campaign-search.html", title: { vi: "Tìm chiến dịch theo tên hoặc mã", en: "Find a campaign by name or code" }, kind: "example" },
  ],
};
export default meta;
