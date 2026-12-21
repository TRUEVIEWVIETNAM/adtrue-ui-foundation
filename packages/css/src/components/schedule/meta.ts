import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "schedule",
  "title": {
    "vi": "Lịch phát",
    "en": "Schedule"
  },
  "summary": {
    "vi": "Dòng thời gian 24 giờ theo làn: mỗi khối là một khoảng phát, đặt theo phút trong ngày.",
    "en": "A 24-hour timeline in lanes: each block is a playback slot placed by minute of the day."
  },
  "use": {
    "vi": [
      "Lịch phát của màn hình hoặc playlist trong một ngày",
      "So sánh lịch đã duyệt, chờ duyệt, nội dung mặc định và khoảng trống"
    ],
    "en": [
      "A day of playback for screens or playlists",
      "Comparing approved, pending, default content and gaps"
    ]
  },
  "avoid": {
    "vi": [
      "Dòng sự kiện theo thứ tự (dùng timeline)",
      "Lịch nhiều ngày dạng tháng (dùng event-calendar)"
    ],
    "en": [
      "An ordered list of events (use timeline)",
      "Multi-day month views (use event-calendar)"
    ]
  },
  "root": "at-schedule",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Lịch phát DOOH theo làn 24 giờ; lịch của Ant và Carbon là lịch tháng.", "en": "DOOH broadcast schedule in 24-hour lanes; the Ant and Carbon calendars are month calendars." } },
  "group": "data",
  "noJs": "Fully static: positions come from --at-start / --at-end (minutes, 0–1440) in the style attribute.",
  "a11y": [
    "The schedule scrolls sideways on narrow screens: give at-schedule role=\"region\", an aria-label and tabindex=\"0\" so keyboard users can scroll it.",
    "Each track is a <ul> named by its lane label (aria-labelledby); each block is an <li> whose text says the time and the content (\"08:00–12:00 Khuyến mãi Tết\").",
    "The hour scale is aria-hidden: the times are in the blocks.",
    "Block colours are chart-N with chart-N-on text (4.5:1). Pending, default and gap differ by pattern and border, not only by colour; say the state in the lane label or the block text.",
    "Colours a user picks for their own data (a schedule's category) come from --at-color-category-1…8, set on the block as --at-schedule-block, with --at-color-category-on as --at-schedule-block-on: the values do not change with the colour scheme and keep white text at 4.5:1. Store the index 1–8, not the hex; let people pick it with the swatch picker (at-swatch)."
  ],
  "elements": [
    "scale",
    "hour",
    "lane",
    "label",
    "track",
    "block",
    "time",
    "name"
  ],
  "aria": [
    {
      "selector": ".at-schedule",
      "requires": [
        "aria-label|aria-labelledby",
        "tabindex"
      ],
      "message": "schedule is a scroll region: role=\"region\", aria-label and tabindex=\"0\""
    },
    {
      "selector": ".at-schedule__track",
      "requires": [
        "aria-label|aria-labelledby"
      ],
      "message": "schedule track needs a name (aria-labelledby the lane label)"
    }
  ],
  "extraClasses": [
    "at-schedule__block--pending",
    "at-schedule__block--default",
    "at-schedule__block--gap"
  ],
  "modifiers": [],
  "requiredStates": ["empty", "skeleton", "error"],
  "states": [
    { "id": "empty", "attr": "at-empty", "meaning": "No data: at-empty in the schedule grid under the hour scale" },
    { "id": "skeleton", "attr": "at-skeleton", "meaning": "Loading: text bars under the hour scale" },
    { "id": "error", "attr": "at-alert", "meaning": "Load failed: a danger at-alert with a Retry button in at-alert__body, in the schedule grid under the hour scale" },
    {
      "id": "custom", "attr": "data-series",
      "values": ["1", "2", "3", "4", "5", "6", "7", "8"],
      "meaning": "Block colour: chart-N fill, chart-N-on text"
    },
    {
      "id": "custom", "attr": "data-ticks",
      "values": ["1", "3"],
      "meaning": "On at-schedule: a tick every hour or every 3 hours"
    }
  ],
  "parents": [],
  "mistakes": [
    {
      "bad": "<div class=\"at-schedule__block\" style=\"left: 33.3%; width: 16.6%; background: #e8590c\">",
      "good": "<li class=\"at-schedule__block\" data-series=\"5\" style=\"--at-start: 480; --at-end: 720\">",
      "why": "Minutes keep the server code simple and the colour follows the chart tokens in both modes."
    },
    {
      "bad": "background: repeating-linear-gradient(45deg, …) for pending blocks",
      "good": "at-schedule__block--pending (a hatch mask from --at-pattern-hatch)",
      "why": "No gradients outside the logo; the hatch takes the block's text colour in both modes."
    }
  ],
  "examples": [
    {
      "id": "basic",
      "title": {
        "vi": "Cơ bản",
        "en": "Basic"
      },
      "file": "basic.html"
    },
    {
      "id": "states",
      "title": {
        "vi": "Chờ duyệt, mặc định, khoảng trống",
        "en": "Pending, default, gap"
      },
      "file": "states.html"
    },
    {
      "id": "longtext",
      "title": {
        "vi": "Chữ dài",
        "en": "Long text"
      },
      "file": "longtext.html",
      "longText": true
    }
  ]
});
