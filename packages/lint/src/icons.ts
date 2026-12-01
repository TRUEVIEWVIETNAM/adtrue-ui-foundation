import iconList from "../../icons/icons.json" with { type: "json" };

/** Icons in the AdTRUE sprite (Tabler Icons names, packages/icons/icons.json). */
export const ICON_NAMES: ReadonlySet<string> = new Set(iconList as string[]);

/** Material Symbols names used before 1.0 → the Tabler Icons name that replaced them. */
export const RENAMED_ICONS: Readonly<Record<string, string>> = {
  dashboard: "layout-dashboard", smart_toy: "robot", perm_media: "photo-video", queue_music: "playlist",
  calendar_month: "calendar-month", inbox: "inbox", monitor: "device-desktop", hub: "affiliate", devices: "devices",
  lan: "network", bar_chart: "chart-bar", settings: "settings", person: "user", group: "users", apartment: "building",
  apps: "apps", mail: "mail", history: "history", logout: "logout", search: "search", add: "plus", edit: "pencil",
  delete: "trash", download: "download", upload: "upload", filter_list: "filter", more_vert: "dots-vertical",
  chevron_left: "chevron-left", chevron_right: "chevron-right", keyboard_arrow_down: "chevron-down", close: "x",
  check: "check", info: "info-circle", warning: "alert-triangle", error: "alert-circle", check_circle: "circle-check",
  menu: "menu-2", dark_mode: "moon", light_mode: "sun", language: "world", visibility: "eye", visibility_off: "eye-off",
  chat: "message", send: "send", stop: "player-stop", attach_file: "paperclip", content_copy: "copy",
  thumb_up: "thumb-up", thumb_down: "thumb-down", build: "tool", description: "file-text", table_chart: "table",
  picture_as_pdf: "file-type-pdf", draft: "file", image: "photo", arrow_downward: "arrow-down", schedule: "clock",
  more_horiz: "dots",
};

/** Fix text for an icon name that is not in the sprite. */
export function iconFix(name: string): string {
  const renamed = RENAMED_ICONS[name];
  return renamed && ICON_NAMES.has(renamed)
    ? `Use "${renamed}" (Tabler Icons name since 1.0).`
    : "Use a name listed in ai/tokens.md (Icons); if none fits, ask the AdTRUE UI maintainers to add its Tabler Icons name (tabler-icons.io).";
}
