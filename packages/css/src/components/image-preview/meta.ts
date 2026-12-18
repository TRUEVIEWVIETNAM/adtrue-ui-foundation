import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "image-preview",
  "group": "data",
  "title": { "vi": "Image preview", "en": "Image preview" },
  "summary": { "vi": "Bấm thumbnail để xem ảnh lớn trong dialog nền tối, chuyển ảnh trong cùng nhóm bằng nút hoặc phím mũi tên.", "en": "Click a thumbnail to see the image large in a dark dialog and move through its group with buttons or arrow keys." },
  "use": {
    "vi": ["Ảnh trong thư viện media", "Ảnh chụp màn hình phát (bằng chứng phát)"],
    "en": ["Images in the media library", "Screenshots of a screen playing (proof of play)"]
  },
  "avoid": {
    "vi": ["Video: thumbnail video vẫn là link mở file", "Phóng to, xoay hay so sánh ảnh: Image preview chỉ xem", "Ảnh trang trí, logo"],
    "en": ["Videos: a video thumbnail stays a link to the file", "Zooming, rotating or comparing images: Image preview only shows them", "Decorative images and logos"]
  },
  "root": "at-image-preview",
  "refs": { "ant": "Image", "carbon": "—", "mantine": "—" },
  "behavior": "preview",
  "noJs": "Each thumbnail frame is a link to the original file, so without JS a click opens the image itself.",
  "a11y": [
    "The thumbnail frame is a link (a.at-media__frame with href and data-at-preview=\"<group>\"); its image keeps its alt text.",
    "The dialog is a modal <dialog> named by its caption (the figure's figcaption, else the image's alt). Focus goes to the close button (\"Đóng\") when it opens and back to the thumbnail when it closes.",
    "The counter (\"2 / 8\") is aria-live=\"polite\". ← → move, Home / End go to the first / last image; there is no wrap-around and the button at an end is disabled. A group of one image has no counter and no previous / next buttons.",
    "While an image loads a spinner shows; if it fails, \"Không tải được ảnh\" (role=\"alert\") with a link to the original.",
    "The backdrop is dark in both themes; its text, buttons and focus ring use the sidebar colors, which pass AA on it."
  ],
  "elements": ["bar", "count", "stage", "image", "spinner", "error", "caption", "original", "prev", "next"],
  "modifiers": [],
  "states": [],
  "aria": [
    { "selector": "[data-at-preview]:not(a[href])", "requires": [], "forbids": ["data-at-preview"], "message": "data-at-preview goes on the thumbnail's link to the original image (a.at-media__frame with href), so it still works without JS." }
  ],
  "parents": [],
  "mistakes": [
    { "bad": "<div class=\"at-media__frame\" data-at-preview=\"library\"><img class=\"at-media__image\" src=\"/thumbs/tet.jpg\" alt=\"Banner Tết\"></div>", "good": "<a class=\"at-media__frame\" href=\"/files/tet.jpg\" data-at-preview=\"library\"><img class=\"at-media__image\" src=\"/thumbs/tet.jpg\" alt=\"Banner Tết\"></a>", "why": "A div is not reachable by keyboard and opens nothing without JS; the link opens the original either way." }
  ],
  "examples": [
    { "id": "basic", "title": { "vi": "Thư viện media", "en": "Media library" }, "file": "basic.html", "interactive": true },
    { "id": "states", "title": { "vi": "Một ảnh và ảnh lỗi", "en": "One image and a broken image" }, "file": "states.html", "interactive": true },
    { "id": "longtext", "title": { "vi": "Chú thích dài", "en": "Long captions" }, "file": "longtext.html", "longText": true, "interactive": true }
  ]
});
