import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "media-thumb",
  "group": "data",
  "title": {
    "vi": "Ảnh xem trước media",
    "en": "Media thumbnail"
  },
  "summary": {
    "vi": "Ảnh xem trước video / ảnh, tỉ lệ 16:9, vuông hoặc dọc.",
    "en": "Video or image preview in 16:9, square or portrait."
  },
  "use": {
    "vi": [
      "Lưới thư viện media"
    ],
    "en": [
      "Media library grid"
    ]
  },
  "avoid": {
    "vi": [
      "Ảnh minh hoạ trong nội dung"
    ],
    "en": [
      "Illustrations in content"
    ]
  },
  "root": "at-media",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Ảnh xem trước video hoặc ảnh quảng cáo theo tỉ lệ màn hình DOOH, kèm trạng thái xử lý.", "en": "A preview of an ad video or image in DOOH screen ratios, with its processing state." } },
  "noJs": "Fully static.",
  "a11y": [
    "A <video> or <audio> preview takes aria-label (or aria-labelledby pointing at the title), not alt.",
    "The status layer (at-media__status) has role=\"status\" so screen readers hear \"Đang transcode\" or the error; its spinner is aria-hidden."
  ],
  "modifiers": [
    "square",
    "portrait",
    "audio",
    "processing",
    "error"
  ],
  "elements": [
    "frame",
    "image",
    "badge",
    "status",
    "title"
  ],
  "aria": [
    {
      "selector": ".at-media__image:not(video, audio)",
      "requires": [
        "alt"
      ],
      "message": "thumbnail needs alt"
    },
    {
      "selector": ".at-media__image:is(video, audio)",
      "requires": [
        "aria-label|aria-labelledby"
      ],
      "message": "video and audio need aria-label or aria-labelledby (alt does not apply)"
    }
  ],
  "states": [
    { "id": "custom", "attr": "data-state", "values": ["processing", "error"], "meaning": "File state: processing (transcode, dashed frame) or error (danger frame); pair it with at-media__status inside the frame" }
  ],
  "deprecated": [
    { "modifier": "processing", "since": "1.22.0", "use": { "vi": "dùng data-state=\"processing\" trên at-media", "en": "use data-state=\"processing\" on at-media" } },
    { "modifier": "error", "since": "1.22.0", "use": { "vi": "dùng data-state=\"error\" trên at-media", "en": "use data-state=\"error\" on at-media" } }
  ],
  "parents": [],
  "mistakes": [
    {
      "bad": "<video class=\"at-media__image\" alt=\"Xem trước\">",
      "good": "<video class=\"at-media__image\" aria-label=\"Xem trước\" controls preload=\"metadata\">",
      "why": "alt is ignored on video and audio; the name comes from aria-label."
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
        "vi": "Trạng thái",
        "en": "States"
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
    },
    {
      "id": "video",
      "title": {
        "vi": "Video, audio và trạng thái",
        "en": "Video, audio and status"
      },
      "file": "video.html"
    }
  ]
});
