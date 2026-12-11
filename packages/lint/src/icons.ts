import iconList from "../../icons/icons.json" with { type: "json" };
import map from "./migrate-map.json" with { type: "json" };

/** Icons in the AdTRUE sprite (Tabler Icons names, packages/icons/icons.json). */
export const ICON_NAMES: ReadonlySet<string> = new Set(iconList as string[]);

/** Material Symbols names (AdTRUE UI before 1.0, and products moving off Material) → their Tabler Icons name: the map's material entries. */
export const RENAMED_ICONS: Readonly<Record<string, string>> = Object.fromEntries(
  (map.entries as { kind: string; source: string; from: string; to: string | null }[])
    .filter((e) => e.kind === "icon" && e.source === "material" && e.to)
    .map((e) => [e.from, e.to as string]),
);

/** Removed from the sprite in 1.4: the sprite keeps only the icons the system itself uses. */
export const REMOVED_ICONS: ReadonlySet<string> = new Set(["affiliate", "apps", "arrow-down", "clock", "keyboard", "loader-2", "mail", "message", "minus", "network", "photo", "tag", "world"]);

const INSTALL_TABLER =
  "Install Tabler Icons in the project (@tabler/icons-react, SVG files from @tabler/icons, or a project sprite: adtrue-ui icons build --names <name> --out project-icons.svg) and use the icon with class at-icon; see ai/tokens.md (Icons).";

/** Fix text for an icon name that is not in the sprite. */
export function iconFix(name: string): string {
  if (REMOVED_ICONS.has(name)) return `Removed from the AdTRUE sprite in 1.4. ${INSTALL_TABLER}`;
  const renamed = RENAMED_ICONS[name];
  if (renamed && ICON_NAMES.has(renamed)) return `Use "${renamed}" (Tabler Icons name since 1.0).`;
  if (renamed && REMOVED_ICONS.has(renamed)) return `Its Tabler name is "${renamed}", no longer in the AdTRUE sprite. ${INSTALL_TABLER}`;
  return `Use a name listed in ai/tokens.md (Icons), or for another Tabler icon: ${INSTALL_TABLER}`;
}
