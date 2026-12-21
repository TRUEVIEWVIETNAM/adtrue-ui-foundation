import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "event-calendar",
  "group": "data",
  "title": { "vi": "Event calendar", "en": "Event calendar" },
  "summary": { "vi": "Lịch tháng bắt đầu từ thứ Hai, mỗi ngày liệt kê chiến dịch hoặc lịch phát; dưới 600px thành danh sách theo ngày.", "en": "A month calendar starting on Monday that lists campaigns or playback per day; under 600px it becomes a list by day." },
  "use": {
    "vi": ["Xem chiến dịch theo ngày trong một tháng", "Lịch phát nhiều ngày của một nhóm màn hình"],
    "en": ["Campaigns by day across a month", "Multi-day playback of a screen group"]
  },
  "avoid": {
    "vi": ["Xem theo giờ trong ngày (dùng schedule)", "Chọn ngày trong form (dùng date-picker)", "Danh sách dài cần lọc và sắp xếp (dùng table)"],
    "en": ["Hours within a day (use schedule)", "Picking a date in a form (use date-picker)", "Long lists to filter and sort (use table)"]
  },
  "root": "at-event-calendar",
  "refs": { "ant": "Calendar", "carbon": "—", "mantine": "—" },
  "noJs": "Rendered on the server: month navigation is links (?month=YYYY-MM) and \"+N sự kiện\" is a <details> that opens natively. With JS the popover behavior closes it on an outside click or Esc.",
  "a11y": [
    "A <table> with a visually hidden caption; the weekday headers are th scope=\"col\" with abbr (\"T2\" with title \"Thứ Hai\"), so each cell is read with its weekday.",
    "Each day starts with <time datetime=\"YYYY-MM-DD\">; today has aria-current=\"date\" on its cell and a filled date. Days of the next or previous month carry data-outside.",
    "Events are links with the normal text color (AA); the category color is only a dot (3:1 on the cell), never the only cue.",
    "At most 3 events per day; the rest are in \"+N sự kiện\", a details popover named \"Sự kiện ngày dd/mm/yyyy\" listing all of them.",
    "Under 600px of its own width the grid becomes a list of the days that have events, each under its full date (\"Thứ Sáu, 15/01/2027\")."
  ],
  "elements": ["header", "title", "nav", "grid", "date", "day-label", "events", "event", "more", "more-trigger", "empty"],
  "modifiers": [],
  "states": [],
  "aria": [],
  "parents": [],
  "mistakes": [
    { "bad": "<td>15<div class=\"at-event-calendar__event\" style=\"background:#5b3cc4;color:#fff\">Giảm giá</div></td>", "good": "<td><time class=\"at-event-calendar__date\" datetime=\"2027-01-15\">15</time>…<li><a class=\"at-event-calendar__event\" href=\"/campaigns/sale\" data-color=\"6\" title=\"Giảm giá\">Giảm giá</a></li></td>", "why": "White text on category colors fails AA for some colors, a bare number has no date for assistive tech, and a div is not reachable by keyboard." }
  ],
  "examples": [
    { "id": "basic", "title": { "vi": "Tháng có chiến dịch", "en": "A month of campaigns" }, "file": "basic.html" },
    { "id": "states", "title": { "vi": "Tháng trống và ngày nhiều sự kiện", "en": "Empty month and a busy day" }, "file": "states.html" },
    { "id": "longtext", "title": { "vi": "Tên chiến dịch dài", "en": "Long campaign names" }, "file": "longtext.html", "longText": true }
  ]
});
