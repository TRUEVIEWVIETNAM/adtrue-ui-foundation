import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "mentions",
  "group": "input",
  "title": { "vi": "Mentions", "en": "Mentions" },
  "summary": {
    "vi": "Ô bình luận gõ @ để nhắc tên đồng nghiệp; id của người được nhắc gửi kèm để server báo cho họ.",
    "en": "A comment box where \"@\" mentions a colleague; the ids of the people mentioned are sent along so the server can notify them."
  },
  "use": {
    "vi": ["Bình luận duyệt chiến dịch", "Ghi chú lịch phát hoặc ghi chú trên màn hình cần báo cho một người"],
    "en": ["Campaign review comments", "Schedule or screen notes that should reach a person"]
  },
  "avoid": {
    "vi": ["Chọn người cho một trường của form (người phụ trách, người duyệt): dùng Combobox hoặc Multi-select", "Ô nhập của khung chat với trợ lý: dùng Composer"],
    "en": ["Picking people for a form field (owner, reviewer): use Combobox or Multi-select", "The input of the assistant chat: use Composer"]
  },
  "root": "at-mentions",
  "refs": { "ant": "Mentions", "carbon": "—" },
  "behavior": "mentions",
  "requiredStates": ["loading"],
  "noJs": "A plain textarea: people type \"@Name\" themselves and the form sends the text only, no mentions[] ids; the server may look names up if it wants.",
  "a11y": [
    "The textarea keeps the field's label; with JS it becomes a combobox (aria-expanded, aria-controls, aria-activedescendant) while focus stays in the text.",
    "↑ ↓ move in the open list, Enter or Tab picks, Esc closes it; inside a dialog the first Esc only closes the list.",
    "Each person shows a second line (department · city) from the option's label, so two people with the same name can be told apart.",
    "A pick inserts \"@Name \" with setRangeText: some browsers drop the undo history of the textarea for that edit.",
    "Ids come only from picks: \"@Name\" typed by hand sends no id. An id leaves mentions[] as soon as its \"@Name\" leaves the text."
  ],
  "elements": ["input", "people", "listbox", "option", "match", "description", "empty"],
  "modifiers": [],
  "states": [
    { "id": "disabled", "attr": "disabled", "meaning": "On the textarea; the list never opens" },
    { "id": "readonly", "attr": "readonly", "meaning": "On the textarea; the list never opens" },
    { "id": "invalid", "attr": "aria-invalid", "values": ["true"], "meaning": "On the textarea, with aria-describedby to the error" },
    { "id": "loading", "attr": "aria-busy", "values": ["true"], "meaning": "On at-mentions while the app fetches people (after at:search): a spinner in the corner" }
  ],
  "aria": [],
  "parents": [],
  "mistakes": [
    { "bad": "<textarea class=\"at-textarea\" name=\"comment\"></textarea> <!-- server looks for @names in the text -->", "good": "<div class=\"at-mentions\" data-at-mentions=\"mentions[]\"><textarea class=\"at-textarea at-mentions__input\" …></textarea><datalist class=\"at-mentions__people\"><option value=\"Nguyễn Minh An\" data-id=\"u-12\" label=\"Kế hoạch · Hà Nội\"></option></datalist></div>", "why": "Names are not unique: the id of the person picked is the only safe way to notify the right one." }
  ],
  "examples": [
    { "id": "basic", "title": { "vi": "Cơ bản", "en": "Basic" }, "file": "basic.html", "interactive": true },
    { "id": "states", "title": { "vi": "Trạng thái", "en": "States" }, "file": "states.html", "interactive": true },
    { "id": "longtext", "title": { "vi": "Chữ dài", "en": "Long text" }, "file": "longtext.html", "longText": true }
  ]
});
