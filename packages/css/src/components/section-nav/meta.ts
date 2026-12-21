import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "section-nav",
  "title": {
    "vi": "Mục lục trang",
    "en": "Section nav"
  },
  "summary": {
    "vi": "Mục lục của một trang hoặc form dài (cài đặt): cột dính bên trái từ 1024px, một hàng link trên điện thoại.",
    "en": "The table of contents of one long page or form (settings): a sticky column from 1024px, one row of links on phones."
  },
  "use": {
    "vi": [
      "Một form hoặc trang dài chia nhiều phần (trang cài đặt, hồ sơ thiết bị)"
    ],
    "en": [
      "One long form or page in several sections (a settings page, a device profile)"
    ]
  },
  "avoid": {
    "vi": [
      "Các phần là trang hoặc form riêng, lưu riêng (dùng tabs)",
      "Điều hướng chính của ứng dụng (dùng sidebar)"
    ],
    "en": [
      "Sections that are separate pages or forms, saved separately (use tabs)",
      "The app's main navigation (use sidebar)"
    ]
  },
  "root": "at-section-nav",
  "refs": { "ant": "Anchor", "carbon": "—" },
  "group": "navigation",
  "behavior": "section-nav",
  "noJs": "Plain anchor links: they jump to each section. Nothing is marked as current unless the server sets aria-current.",
  "a11y": [
    "A <nav> with its own aria-label, so screen readers tell it apart from the main navigation.",
    "With @adtrue/js the link of the section at the top of the view gets aria-current=\"true\"; the current link is filled and has a 2px bar, not colour alone.",
    "Every section is a heading-labelled region (at-card with aria-labelledby, or a section with an h2) with the id the link points to."
  ],
  "elements": [
    "link"
  ],
  "aria": [
    { "selector": ".at-section-nav__link[aria-disabled=\"true\"]", "requires": ["role"], "forbids": ["href"], "message": "a disabled link has role=\"link\" (or its own role) and no href (state-debt §5)" },
    {
      "selector": ".at-section-nav",
      "requires": [
        "aria-label|aria-labelledby"
      ],
      "message": "section nav needs a name (aria-label)"
    }
  ],
  "modifiers": [],
  "states": [
    { "id": "disabled", "attr": "aria-disabled", "values": ["true"], "meaning": "Cannot be used: aria-disabled=\"true\" and no href on a link (disabled on a button); muted, not-allowed, no hover" },
    {
      "id": "selected", "attr": "aria-current",
      "values": [
        "true"
      ],
      "meaning": "Section now at the top of the view"
    }
  ],
  "parents": [],
  "mistakes": [
    {
      "bad": "at-tabs with one panel per group for a single settings form",
      "good": "at-grid at-grid--aside-main with at-section-nav and every group as an at-card with an id",
      "why": "Tabs hide the other groups, so people miss fields and cannot scan the whole form; one Save button cannot cover panels they never opened."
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
        "vi": "Trong trang cài đặt",
        "en": "In a settings page"
      },
      "file": "states.html",
      "interactive": true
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
