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

/** Removed from the sprite in 1.4: the sprite keeps only the icons the system itself uses. */
export const REMOVED_ICONS: ReadonlySet<string> = new Set(["affiliate", "apps", "arrow-down", "clock", "keyboard", "loader-2", "logout", "mail", "message", "minus", "moon", "network", "photo", "sun", "tag", "world"]);

const INSTALL_TABLER =
  "Install Tabler Icons in the project (@tabler/icons-react, or SVG files from @tabler/icons) and use the icon with class at-icon; see ai/tokens.md (Icons).";

/** Fix text for an icon name that is not in the sprite. */
export function iconFix(name: string): string {
  if (REMOVED_ICONS.has(name)) return `Removed from the AdTRUE sprite in 1.4. ${INSTALL_TABLER}`;
  const renamed = RENAMED_ICONS[name];
  if (renamed && ICON_NAMES.has(renamed)) return `Use "${renamed}" (Tabler Icons name since 1.0).`;
  if (renamed && REMOVED_ICONS.has(renamed)) return `Its Tabler name is "${renamed}", no longer in the AdTRUE sprite. ${INSTALL_TABLER}`;
  return `Use a name listed in ai/tokens.md (Icons), or for another Tabler icon: ${INSTALL_TABLER}`;
}
